/**
 * Step definitions for testing/bdd/features/cicd/smart-ci-gating.feature (@ci-contract, #934).
 * Run with: npm run test:bdd:ci
 */
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import type { SongBddWorld } from '../../support/world';
import { decide } from '../../../../scripts/cicd/lib/changedScope.mjs';
import { CHANGED_SCOPE_RUN, checkNameFor, loadWorkflow, type WorkflowJob, type WorkflowStep } from '../../../support/workflowContract';

const GUARD = "steps.scope.outputs.heavy != 'false'";
const GATED: Record<string, string> = { db: 'ci.yml', build: 'ci.yml', e2e: 'e2e.yml' };
/** The job whose classifier gates a required check: the check's own job, or for e2e the smoke job it waits for (#944). */
const CLASSIFIED_BY: Record<string, string> = { db: 'db', build: 'build', e2e: 'e2e-smoke' };
/** The job that reports a required check: its own id, or for e2e the gate job `e2e-gate` (#944 review B1). */
const JOB_OF: Record<string, string> = { db: 'db', build: 'build', e2e: 'e2e-gate' };
/** The job conditions that never skip the job that reports a required check. */
const REPORTS_ALWAYS = [undefined, "github.event_name == 'pull_request'", "${{ always() && github.event_name == 'pull_request' }}"];

interface GatingState {
  event: string;
  draft: boolean;
  files: string[] | null;
  decision?: { heavy: boolean; reason: string };
}

const state = new WeakMap<SongBddWorld, GatingState>();
const gating = (world: SongBddWorld) => {
  const s = state.get(world);
  assert.ok(s, 'no change was described');
  return s;
};

const steps = (job: WorkflowJob | undefined): WorkflowStep[] => job?.steps ?? [];
const scopeIndex = (job: WorkflowJob | undefined) => steps(job).findIndex((s) => s.id === 'scope');
const job = (jobId: string) => loadWorkflow(GATED[jobId]).jobs[JOB_OF[jobId]] as WorkflowJob & { name?: string };
const classifierJob = (jobId: string) => loadWorkflow(GATED[jobId]).jobs[CLASSIFIED_BY[jobId]] as WorkflowJob;
const nameFor = (jobId: string, draft: boolean) =>
  // The job name is a GitHub expression; evaluate it for a pull request into develop.
  checkNameFor(JOB_OF[jobId], job(jobId), {
    event_name: 'pull_request',
    ref: 'refs/pull/1/merge',
    base_ref: 'develop',
    event: { pull_request: { draft, number: 1, head: { repo: { fork: false } } } },
  });

Given('a pull request into develop that changes only {string} and {string}', function (this: SongBddWorld, a: string, b: string) {
  state.set(this, { event: 'pull_request', draft: false, files: [a, b] });
});

Given('a draft pull request into develop that changes only {string} and {string}', function (this: SongBddWorld, a: string, b: string) {
  state.set(this, { event: 'pull_request', draft: true, files: [a, b] });
});

Given('a pull request into develop whose changed files are unknown', function (this: SongBddWorld) {
  state.set(this, { event: 'pull_request', draft: false, files: null });
});

Given('a {word} event that changes {string} and {string}', function (this: SongBddWorld, event: string, a: string, b: string) {
  state.set(this, { event, draft: false, files: [a, b] });
});

When('the change classifier decides', function (this: SongBddWorld) {
  const s = gating(this);
  // ci.yml and e2e.yml let only a pull request skip.
  s.decision = decide({ event: s.event, draft: s.draft, files: s.files, skipOn: 'pull_request' });
});

Then('the heavy steps are skipped', function (this: SongBddWorld) {
  assert.equal(gating(this).decision?.heavy, false, JSON.stringify(gating(this).decision));
});

Then('the heavy steps run', function (this: SongBddWorld) {
  assert.equal(gating(this).decision?.heavy, true, JSON.stringify(gating(this).decision));
});

Then(
  'the required jobs {string}, {string} and {string} always run and guard every step after the classifier',
  function (this: SongBddWorld, a: string, b: string, c: string) {
    for (const jobId of [a, b, c]) {
      // A job-level condition other than "is a pull request" could skip the job, and a skipped required job counts as passing.
      assert.ok(REPORTS_ALWAYS.includes(job(jobId).if), `${jobId} has the job condition ${job(jobId).if}`);
      const j = classifierJob(jobId);
      const index = scopeIndex(j);
      assert.ok(index >= 0, `${CLASSIFIED_BY[jobId]} has no classifier step`);
      assert.equal(steps(j)[index].run, CHANGED_SCOPE_RUN);
      for (const s of steps(j).slice(index + 1)) {
        assert.ok((s.if ?? '').includes(GUARD), `${jobId}: "${s.name ?? s.uses ?? s.run}" is not guarded`);
      }
    }
  },
);

Then(
  'the jobs {string}, {string}, {string}, {string}, {string} and {string} always run in full',
  function (this: SongBddWorld, a: string, b: string, c: string, d: string, e: string, f: string) {
    const ci = loadWorkflow('ci.yml');
    for (const jobId of [a, b, c, d, e, f]) {
      assert.ok(ci.jobs[jobId], `ci.yml has no job ${jobId}`);
      assert.ok(!JSON.stringify(ci.jobs[jobId]).includes('steps.scope'), `${jobId} is gated`);
    }
  },
);

Then('no CI or E2E trigger has a paths filter', function () {
  for (const file of ['ci.yml', 'e2e.yml', 'pr-lint.yml']) {
    assert.doesNotMatch(loadWorkflow(file).raw, /paths(-ignore)?:/, file);
  }
});

Then(
  'on a draft the jobs {string}, {string} and {string} report under another name than their required check',
  function (this: SongBddWorld, a: string, b: string, c: string) {
    for (const jobId of [a, b, c]) {
      assert.notEqual(nameFor(jobId, true), jobId);
      assert.equal(steps(classifierJob(jobId))[scopeIndex(classifierJob(jobId))]?.env?.PR_DRAFT, '${{ github.event.pull_request.draft }}');
    }
  },
);

Then('on a ready pull request they report under their required check name', function () {
  for (const jobId of Object.keys(GATED)) assert.equal(nameFor(jobId, false), jobId);
});

Then('CI and E2E run again when the pull request is marked {string}', function (this: SongBddWorld, type: string) {
  for (const file of ['ci.yml', 'e2e.yml']) {
    const pr = loadWorkflow(file).on.pull_request as { types?: string[] } | null;
    assert.ok(pr?.types?.includes(type), `${file} does not run on ${type}`);
    for (const t of ['opened', 'synchronize', 'reopened']) assert.ok(pr?.types?.includes(t), `${file} no longer runs on ${t}`);
  }
});

Then(
  'a push to develop skips the image build only when the change is docs-only and the previous commit got its image',
  function () {
    const build = loadWorkflow('docker.yml').jobs.build;
    const index = scopeIndex(build);
    assert.ok(index >= 0, 'docker.yml build has no classifier step');
    const previous = steps(build).slice(0, index).find((s) => s.id === 'previous');
    assert.equal(previous?.if, "github.event_name == 'push' && github.ref == 'refs/heads/develop'");
    assert.equal(steps(build)[index].env?.SCOPE_SKIP_ON, "${{ steps.previous.outputs.built == 'true' && 'push' || 'none' }}");
    for (const s of steps(build).slice(index + 1)) assert.ok((s.if ?? '').includes(GUARD), `"${s.name ?? s.uses}" is not guarded`);
  },
);
