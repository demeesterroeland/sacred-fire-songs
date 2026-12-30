#!/usr/bin/env node
/**
 * Warning-only guard for testing/bdd/pending-baseline.json (Chore 10.1.16, #799):
 * the pending-scenario ratchet reads the baseline of the branch it checks, so a
 * PR can raise it. This makes such a raise visible. It never fails.
 *
 * Run by the `pr-policy` job of .github/workflows/pr-lint.yml; tested by
 * testing/contracts/vitest/scripts/pendingBaselineWarning.test.ts.
 *
 * CLI: node scripts/cicd/lib/pendingBaselineWarning.mjs <base-baseline> [<head-baseline>]
 */
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const BASELINE_FILE = 'testing/bdd/pending-baseline.json';
const [baseFile, headFile = BASELINE_FILE] = process.argv.slice(2);

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

function warnings() {
  if (!existsSync(baseFile)) return { note: 'The base branch has no pending baseline; nothing to compare.', raised: [] };
  const base = readJson(baseFile);
  const raised = Object.entries(readJson(headFile))
    .map(([profile, { count }]) => ({ profile, from: base[profile]?.count ?? 0, to: count }))
    .filter(({ from, to }) => to > from)
    .map(({ profile, from, to }) => `${profile} pending baseline went up: ${from} -> ${to}`);
  return { note: 'No pending baseline count went up.', raised };
}

let result;
try {
  result = warnings();
} catch (error) {
  result = { raised: [`Pending baseline check could not run: ${error.message.split('\n')[0]}`] };
}

const lines = result.raised.length > 0 ? result.raised.map((r) => `⚠️ ${r}`) : [`✅ ${result.note}`];
for (const raised of result.raised) console.log(`::warning file=${BASELINE_FILE}::${raised}`);
console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
