#!/usr/bin/env node
/**
 * Shrink-only ratchet for pending BDD scenarios (Chore 10.1.16, #799).
 *
 * The cucumber.json profiles run with `strict: false`, so pending and undefined
 * steps pass the job. This check compares the profile's Cucumber JSON report with
 * testing/bdd/pending-baseline.json and fails when a pending scenario is added,
 * or when one was implemented and the baseline was not lowered.
 *
 * Run by the `bdd` (unit) and `db` (seed) jobs of .github/workflows/ci.yml;
 * tested by testing/contracts/vitest/scripts/bddPendingRatchet.test.ts.
 *
 * CLI: node scripts/cicd/lib/bddPendingRatchet.mjs <profile> [--report <file>] [--baseline <file>]
 *      defaults: reports/cucumber/<profile>.json and testing/bdd/pending-baseline.json
 */
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const BASELINE_FILE = 'testing/bdd/pending-baseline.json';
const NOT_IMPLEMENTED = new Set(['pending', 'undefined']);

/**
 * Example rows of an outline share its name, so their id also carries a short
 * hash of the expanded step texts, data tables and doc strings (hooks excluded,
 * no line numbers).
 */
function rowKey(scenario) {
  const text = (scenario.steps ?? [])
    .filter((step) => !step.hidden)
    .map((step) => {
      const args = (step.arguments ?? []).map((arg) => arg.content ?? arg.rows?.map((row) => row.cells));
      return `${step.keyword}${step.name}${args.length ? JSON.stringify(args) : ''}`;
    });
  return createHash('sha1').update(text.join('\n')).digest('hex').slice(0, 8);
}

/**
 * Pending and undefined scenarios of a Cucumber JSON report. The id has no line
 * number, so editing a feature file above a scenario does not "add" one.
 *
 * @returns {{ id: string, location: string }[]}
 */
export function pendingScenarios(report) {
  return report.flatMap(({ uri, elements = [] }) => {
    // Examples under "Scenario:" keep that keyword; their rows show as a repeated name.
    const repeated = (name) => elements.filter((s) => s.name === name).length > 1;
    const isRow = (s) => /Outline|Template/.test(s.keyword) || repeated(s.name);

    return elements
      .filter((s) => (s.steps ?? []).some((step) => NOT_IMPLEMENTED.has(step.result?.status)))
      .map((s) => ({
        id: isRow(s) ? `${uri} :: ${s.name} [${rowKey(s)}]` : `${uri} :: ${s.name}`,
        location: `${uri}:${s.line}`,
      }));
  });
}

function groupById(pending) {
  const byId = new Map();
  for (const { id, location } of pending) byId.set(id, [...(byId.get(id) ?? []), location]);
  return byId;
}

const countOf = (list, id) => list.filter((item) => item === id).length;

/**
 * Fails on a pending scenario that is not in the baseline, and on a baseline
 * entry that is no longer pending, so the baseline can only shrink.
 *
 * @param {string} profile cucumber.json profile
 * @param {{ count: number, scenarios: string[] }} baseline entry of the profile
 * @param {{ id: string, location: string }[]} pending
 */
export function checkRatchet(profile, baseline, pending) {
  const current = groupById(pending);
  const ids = pending.map((p) => p.id).sort();
  const added = [...current].filter(([id, locations]) => locations.length > countOf(baseline.scenarios, id));
  const removed = [...new Set(baseline.scenarios)].filter((id) => countOf(baseline.scenarios, id) > countOf(ids, id));
  const consistent = baseline.count === baseline.scenarios.length;

  const lines = [`BDD pending ratchet "${profile}": ${pending.length} pending or undefined scenarios, baseline ${baseline.count}`];
  for (const [id, locations] of added) lines.push(`  new pending: ${id} (${locations.join(', ')})`);
  for (const id of removed) lines.push(`  no longer pending: ${id}`);
  if (!consistent) lines.push(`  broken baseline: "count" is ${baseline.count} but "scenarios" lists ${baseline.scenarios.length}`);

  const replacement = `"${profile}" in ${BASELINE_FILE} with:\n"${profile}": ${JSON.stringify({ count: ids.length, scenarios: ids }, null, 2)}`;
  if (added.length > 0) {
    lines.push('Implement the new scenarios. For a renamed or moved scenario, rename its entry in the baseline.');
    if (removed.length > 0 && ids.length <= baseline.count) lines.push(`If this is a rename, replace ${replacement}`);
  } else if (removed.length > 0 || !consistent) {
    lines.push(`Replace ${replacement}`);
  }

  return { ok: added.length === 0 && removed.length === 0 && consistent, message: lines.join('\n') };
}

const USAGE = 'Usage: node scripts/cicd/lib/bddPendingRatchet.mjs <profile> [--report <file>] [--baseline <file>]';

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

function run(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: { report: { type: 'string' }, baseline: { type: 'string', default: BASELINE_FILE } },
  });
  const [profile] = positionals;
  if (!profile) throw new Error(USAGE);

  const reportFile = values.report ?? `reports/cucumber/${profile}.json`;
  const report = readJson(reportFile);
  if (!Array.isArray(report)) throw new Error(`${reportFile} is not a Cucumber JSON report`);
  if (!report.some((feature) => feature.elements?.length > 0)) throw new Error(`${reportFile} has no scenarios`);
  const entry = readJson(values.baseline)[profile];
  if (!entry) throw new Error(`${values.baseline} has no "${profile}" entry`);

  return checkRatchet(profile, entry, pendingScenarios(report));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let result;
  try {
    result = run(process.argv.slice(2));
  } catch (error) {
    result = { ok: false, message: error.message };
  }
  console.log(result.message);
  if (!result.ok) {
    console.log('::error::BDD pending ratchet failed (see the log of this step)');
    process.exitCode = 1;
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n\`\`\`\n${result.message}\n\`\`\`\n`);
  }
}
