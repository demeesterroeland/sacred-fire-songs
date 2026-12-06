/**
 * Step definitions for testing/bdd/features/cicd/e2e-traceability.feature (@ci-contract).
 * Builds a throwaway repository and runs the real traceability contract on it.
 */
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { checkTraceability } from '../../../support/e2eTraceability';

const SCENARIO = 'Sing the opening song';
const ID = 'demo-sing-opening-song';

interface Repo {
  root: string;
  allowlist: string[];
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
  write(root, 'e2e/tests/demo.spec.ts', "import { test } from '@playwright/test';\n\ntest('another journey', async () => {});\n");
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
    'e2e/tests/demo.spec.ts',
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
