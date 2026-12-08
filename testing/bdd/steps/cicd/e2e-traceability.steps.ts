/**
 * Step definitions for testing/bdd/features/cicd/e2e-traceability.feature (@ci-contract).
 * Builds a throwaway repository and runs the real traceability contract on it.
 */
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { checkTraceability } from '../../../support/e2eTraceability';

const SCENARIO = 'Sing the opening song';
const ID = 'demo-sing-opening-song';

interface Repo {
  root: string;
  allowlist: string[];
  /** Set by "When the traceability contract runs". */
  violations?: string[];
}

const repos = new WeakMap<object, Repo>();

function current(world: object): Repo {
  const repo = repos.get(world);
  assert.ok(repo, 'start the scenario with Given a feature file with an "@e2e" scenario …');
  return repo;
}

function write(root: string, file: string, source: string) {
  const target = path.join(root, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, source);
}

Given('a feature file with an {string} scenario that no Playwright test links to', function (tag: string) {
  const root = mkdtempSync(path.join(tmpdir(), 'e2e-traceability-scenario-'));
  write(
    root,
    'testing/bdd/features/demo.feature',
    ['Feature: Demo', '', `  ${tag} @scenario:${ID}`, `  Scenario: ${SCENARIO}`, '    Then the song is sung', ''].join('\n'),
  );
  write(root, 'testing/e2e/tests/demo.spec.ts', "import { test } from '@playwright/test';\n\ntest('another journey', async () => {});\n");
  repos.set(this, { root, allowlist: [ID] });
});

Given('a scenario on the allowlist that a Playwright test now links to', function () {
  const root = mkdtempSync(path.join(tmpdir(), 'e2e-traceability-scenario-'));
  write(
    root,
    'testing/bdd/features/demo.feature',
    ['Feature: Demo', '', '  @e2e @scenario:' + ID, `  Scenario: ${SCENARIO}`, '    Then the song is sung', ''].join('\n'),
  );
  write(
    root,
    'testing/e2e/tests/demo.spec.ts',
    `import { test } from '@playwright/test';\n\ntest('sings the opening song', { tag: '@scenario:${ID}' }, async () => {});\n`,
  );
  repos.set(this, { root, allowlist: [ID] });
});

Given('the scenario is not on the allowlist', function () {
  current(this).allowlist = [];
});

Then('the traceability contract fails and names the scenario', function () {
  const { root, allowlist } = current(this);
  try {
    const violations = checkTraceability(root, allowlist);

    assert.equal(violations.length, 1, violations.join('\n'));
    assert.ok(violations[0].includes(SCENARIO), violations[0]);
    assert.ok(violations[0].includes('has no Playwright test that links to it'), violations[0]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

Then('the traceability contract fails until the scenario is removed from the allowlist', function () {
  const { root, allowlist } = current(this);
  try {
    const stale = checkTraceability(root, allowlist);

    assert.equal(stale.length, 1, stale.join('\n'));
    assert.ok(stale[0].includes(`@scenario:${ID}`), stale[0]);
    assert.ok(stale[0].includes('remove it from the allowlist'), stale[0]);
    assert.deepEqual(checkTraceability(root, []), [], 'it passes once the scenario is removed');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

const QUARANTINE_ISSUE = '#811';

function demoRepo(tags: string, spec: string): Repo {
  const root = mkdtempSync(path.join(tmpdir(), 'e2e-traceability-scenario-'));
  write(
    root,
    'testing/bdd/features/demo.feature',
    ['Feature: Demo', '', `  ${tags}`, `  Scenario: ${SCENARIO}`, '    Then the song is sung', ''].join('\n'),
  );
  write(root, 'testing/e2e/tests/demo.spec.ts', `import { test } from '@playwright/test';\n\n${spec}\n`);
  return { root, allowlist: [] };
}

const linkedTest = `test('sings the opening song', { tag: '@scenario:${ID}' }, async () => {});`;

Given('an {string} scenario linked only from a spec file with a file-level {string}', function (tag: string, call: string) {
  repos.set(this, demoRepo(`${tag} @scenario:${ID}`, `${call}(true, '${QUARANTINE_ISSUE}: the whole file');\n${linkedTest}`));
});

Given('an {string} scenario with two {string} tags', function (tag: string, prefix: string) {
  repos.set(this, demoRepo(`${tag} ${prefix}${ID} ${prefix}${ID}-again`, linkedTest));
});

When('the traceability contract runs', function () {
  const repo = current(this);
  try {
    repo.violations = checkTraceability(repo.root, repo.allowlist);
  } finally {
    rmSync(repo.root, { recursive: true, force: true });
  }
});

function onlyViolation(world: object): string {
  const { violations = [] } = current(world);
  assert.equal(violations.length, 1, violations.join('\n'));
  assert.ok(violations[0].includes(SCENARIO), violations[0]);
  return violations[0];
}

Then('it fails and names the scenario and the quarantine issue', function () {
  const violation = onlyViolation(this);
  assert.match(violation, new RegExp(`quarantined.*${QUARANTINE_ISSUE}`));
});

Then('it fails and names the scenario', function () {
  const violation = onlyViolation(this);
  assert.ok(violation.includes('2 @scenario tags'), violation);
});

// The `pr-policy` job runs this script with the allowlist of the base branch and that of the pull request.
const WARNING_SCRIPT = path.resolve(import.meta.dirname, '../../../../scripts/cicd/lib/e2eAllowlistWarning.mjs');

interface PullRequest {
  dir: string;
  base: string;
  head: string;
  output?: string;
}

const pullRequests = new WeakMap<object, PullRequest>();

Given('a pull request that raises the count of unlinked scenarios', function () {
  const dir = mkdtempSync(path.join(tmpdir(), 'e2e-allowlist-scenario-'));
  const allowlist = (name: string, scenarios: string[]) => {
    write(dir, name, JSON.stringify({ count: scenarios.length, scenarios }));
    return path.join(dir, name);
  };
  pullRequests.set(this, { dir, base: allowlist('base.json', ['first']), head: allowlist('head.json', ['first', 'second', 'third']) });
});

When('the pull request policy runs', function () {
  const pr = pullRequests.get(this);
  assert.ok(pr, 'start the scenario with Given a pull request …');
  try {
    // No step summary: the demo warning must not show up in the summary of the job that runs this scenario.
    const env = { ...process.env };
    delete env.GITHUB_STEP_SUMMARY;
    const run = spawnSync(process.execPath, [WARNING_SCRIPT, pr.base, pr.head], { encoding: 'utf8', env });
    assert.equal(run.status, 0, run.stderr);
    pr.output = run.stdout;
  } finally {
    rmSync(pr.dir, { recursive: true, force: true });
  }
});

Then('it reports the old and the new count', function () {
  const output = pullRequests.get(this)?.output ?? '';
  // In the annotation line, which is what the author of the pull request sees.
  assert.match(output, /::warning [^\n]*from 1 to 3/);
});
