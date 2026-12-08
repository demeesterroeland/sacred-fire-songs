/**
 * Step definitions for testing/bdd/features/cicd/pending-ratchet.feature (@ci-contract).
 * Runs the real ratchet CLI on a synthetic baseline and report, and reads ci.yml.
 */
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { loadWorkflow, readRepoJson } from '../../../support/workflowContract';

const FEATURE = 'testing/bdd/features/example.feature';
const name = (n: number) => `scenario ${String(n).padStart(3, '0')}`;
const numbers = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

interface RatchetRun {
  profile: string;
  baseline: number;
  pending?: number;
  status?: number | null;
  output?: string;
}

const runs = new WeakMap<object, RatchetRun>();

function current(world: object): RatchetRun {
  const run = runs.get(world);
  assert.ok(run, 'start the scenario with Given the pending baseline …');
  return run;
}

Given('the pending baseline for the {string} profile is {int}', function (profile: string, baseline: number) {
  runs.set(this, { profile, baseline });
});

When('a change makes {int} {string} scenarios pending', function (pending: number, tag: string) {
  const run = current(this);
  assert.equal(tag, `@${run.profile}`);
  const dir = mkdtempSync(path.join(tmpdir(), 'bdd-ratchet-scenario-'));
  try {
    const baselineFile = path.join(dir, 'baseline.json');
    const reportFile = path.join(dir, 'report.json');
    const scenarios = numbers(run.baseline).map((n) => `${FEATURE} :: ${name(n)}`);
    writeFileSync(baselineFile, JSON.stringify({ [run.profile]: { count: run.baseline, scenarios } }));
    const elements = numbers(pending).map((n) => ({
      keyword: 'Scenario',
      name: name(n),
      line: n,
      steps: [{ result: { status: 'pending' } }],
    }));
    writeFileSync(reportFile, JSON.stringify([{ uri: FEATURE, elements }]));

    const r = spawnSync(
      process.execPath,
      ['scripts/cicd/lib/bddPendingRatchet.mjs', run.profile, '--report', reportFile, '--baseline', baselineFile],
      { encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: '' } },
    );
    Object.assign(run, { pending, status: r.status, output: r.stdout + r.stderr });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

Then('the bdd job fails and names the new pending scenario', function () {
  const { profile, pending, status, output } = current(this);
  const job = loadWorkflow('ci.yml').jobs.bdd;
  const ratchet = job.steps?.find((s) => s.run?.trim() === `node scripts/cicd/lib/bddPendingRatchet.mjs ${profile}`);

  assert.ok(ratchet, `the bdd job does not run the ratchet for "${profile}"`);
  assert.equal(ratchet['continue-on-error'], undefined, 'the ratchet step must be able to fail the job');
  assert.equal(status, 1, output);
  assert.ok(output?.includes(`new pending: ${FEATURE} :: ${name(pending!)}`), output);
});

Given('the pending baseline is 0 for every profile', function () {
  const baseline = readRepoJson<Record<string, unknown>>('testing/bdd/pending-baseline.json');
  for (const [profile, entry] of Object.entries(baseline)) assert.deepEqual(entry, { count: 0, scenarios: [] }, profile);
});

Then(
  'every profile in {string} sets {string} to true, except {string}',
  function (file: string, setting: string, except: string) {
    const profiles = readRepoJson<Record<string, Record<string, unknown>>>(file);
    assert.deepEqual(Object.keys(profiles).filter((name) => profiles[name][setting] !== true), [except]);
  },
);
