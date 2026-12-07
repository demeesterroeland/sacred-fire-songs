#!/usr/bin/env node
/**
 * Warning-only guard for testing/bdd/e2e-unlinked.json (Chore 10.1.15, #798): the allowlist of @e2e scenarios that no
 * Playwright test proves is shrink-only, but a PR can edit the file (and the ceiling in the contract test next to
 * it). This makes a scenario that is new on the list visible. It never fails. Same idea as the pending baseline
 * guard of #799 (pendingBaselineWarning.mjs).
 *
 * Run by the `pr-policy` job of .github/workflows/pr-lint.yml; tested by
 * testing/contracts/vitest/scripts/e2eAllowlistWarning.test.ts.
 *
 * CLI: node scripts/cicd/lib/e2eAllowlistWarning.mjs <base-allowlist> [<head-allowlist>]
 */
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const ALLOWLIST_FILE = 'testing/bdd/e2e-unlinked.json';
const [baseFile, headFile = ALLOWLIST_FILE] = process.argv.slice(2);

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

function warnings() {
  if (!existsSync(baseFile)) return { note: 'The base branch has no @e2e allowlist; nothing to compare.', raised: [] };
  const before = readJson(baseFile).scenarios;
  const after = readJson(headFile).scenarios;
  const base = new Set(before);
  const added = after.filter((id) => !base.has(id));
  const counts = `unlinked scenarios: from ${before.length} to ${after.length}`;
  const raised = added.length > 0 ? [`e2e allowlist has new entries: ${added.join(', ')} (${counts}). Write the Playwright test instead of listing the scenario.`] : [];
  return { note: 'No scenario was added to the @e2e allowlist.', raised };
}

let result;
try {
  result = warnings();
} catch (error) {
  result = { raised: [`@e2e allowlist check could not run: ${error.message.split('\n')[0]}`] };
}

const lines = result.raised.length > 0 ? result.raised.map((r) => `⚠️ ${r}`) : [`✅ ${result.note}`];
for (const raised of result.raised) console.log(`::warning file=${ALLOWLIST_FILE}::${raised}`);
console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
