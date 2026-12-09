/**
 * Step definitions for testing/bdd/features/cicd/e2e-full-suite.feature (@ci-contract, #797).
 * Run with: npm run test:bdd:ci
 */
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import type { SongBddWorld } from '../../support/world';
import { loadWorkflow, triggersOnBranch, type Workflow, type WorkflowJob } from '../../../support/workflowContract';

const LOCAL_SUPABASE = /supabase start\b[\s\S]*supabase db reset/;

type MatrixJob = WorkflowJob & { strategy?: { matrix?: { shard?: unknown[] } } };

interface E2eState {
  wf: Workflow;
  job?: string;
}

const state = new WeakMap<SongBddWorld, E2eState>();

function e2e(world: SongBddWorld): E2eState {
  let s = state.get(world);
  if (!s) {
    s = { wf: loadWorkflow('e2e.yml') };
    state.set(world, s);
  }
  return s;
}

function script(job: WorkflowJob | undefined): string {
  return (job?.steps ?? []).map((s) => s.run ?? '').join('\n');
}

function playwrightRun(job: WorkflowJob | undefined): string {
  return (job?.steps ?? []).map((s) => s.run ?? '').find((r) => /playwright test/.test(r)) ?? '';
}

/** A job condition that starts by excluding pull requests (it may narrow further). */
const NON_PR_IF = /^github\.event_name != 'pull_request'(\s|$)/;

/** Non-PR jobs that run `playwright test` without a grep filter. */
function fullJobs(wf: Workflow): string[] {
  return Object.entries(wf.jobs)
    .filter(([, job]) => NON_PR_IF.test(job.if ?? ''))
    .filter(([, job]) => playwrightRun(job) !== '' && !playwrightRun(job).includes('--grep'))
    .map(([name]) => name);
}

Then(
  'a job runs {string} without {string} on schedule, on workflow_dispatch and on push to main',
  function (this: SongBddWorld, cmd: string, filter: string) {
    const s = e2e(this);
    const { wf } = s;
    for (const event of ['schedule', 'workflow_dispatch']) {
      assert.ok(Object.prototype.hasOwnProperty.call(wf.on, event), `${wf.file} has no ${event} trigger`);
    }
    assert.ok(triggersOnBranch(wf, 'push', 'main'), `${wf.file} does not run on push to main`);
    const [job] = fullJobs(wf);
    assert.ok(job, `${wf.file} has no non-PR job running "${cmd}" without a grep filter`);
    assert.ok(!playwrightRun(wf.jobs[job]).includes(filter), `${job} still filters with "${filter}"`);
    s.job = job;
  },
);

Then('a push to {string} starts no run of this workflow', function (this: SongBddWorld, branch: string) {
  const { wf } = e2e(this);
  assert.ok(!triggersOnBranch(wf, 'push', branch), `${wf.file} still runs on push to ${branch}`);
});

Then(
  'that job starts a local Supabase stack and reads no deployment or hosted-database secret',
  function (this: SongBddWorld) {
    const { wf, job } = e2e(this);
    assert.ok(job, 'no full E2E job selected');
    assert.match(script(wf.jobs[job]), LOCAL_SUPABASE, `${job} does not start and reset a local Supabase stack`);
    assert.doesNotMatch(wf.raw, /secrets\./, `${wf.file} reads a secret`);
    assert.doesNotMatch(wf.raw, /STAGING|SUPABASE_DB_PASSWORD|E2E_BASE_URL/, `${wf.file} targets a hosted environment`);
  },
);

Given('the full E2E job', function (this: SongBddWorld) {
  const s = e2e(this);
  const [job] = fullJobs(s.wf);
  assert.ok(job, `${s.wf.file} has no full E2E job`);
  s.job = job;
});

Then('it runs as a matrix of shards with {string}', function (this: SongBddWorld, flag: string) {
  const { wf, job } = e2e(this);
  const matrix = (wf.jobs[job ?? ''] as MatrixJob | undefined)?.strategy?.matrix;
  assert.ok((matrix?.shard?.length ?? 0) > 1, `${job} has no shard matrix`);
  assert.ok(playwrightRun(wf.jobs[job ?? '']).includes(flag), `${job} does not pass ${flag}`);
});

Then('a later job merges the shard reports into one uploaded report', function (this: SongBddWorld) {
  const { wf, job } = e2e(this);
  const merger = Object.entries(wf.jobs).find(([, j]) => /playwright merge-reports/.test(script(j)));
  assert.ok(merger, `${wf.file} has no job running "playwright merge-reports"`);
  const [name, mergeJob] = merger;
  assert.deepEqual(([] as string[]).concat(mergeJob.needs ?? []), [job], `${name} does not wait for ${job}`);
  assert.ok(
    (mergeJob.steps ?? []).some((s) => s.uses?.startsWith('actions/upload-artifact@')),
    `${name} does not upload the merged report`,
  );
});

Given('a pull request into develop', function (this: SongBddWorld) {
  const { wf } = e2e(this);
  assert.ok(triggersOnBranch(wf, 'pull_request', 'develop'), `${wf.file} does not run on pull requests into develop`);
});

Then('only the {string} tests run', function (this: SongBddWorld, tag: string) {
  const { wf } = e2e(this);
  const prJobs = Object.entries(wf.jobs).filter(([, j]) => j.if === "github.event_name == 'pull_request'");
  assert.ok(prJobs.length > 0, `${wf.file} has no pull-request-only job`);
  const runs = Object.values(wf.jobs)
    .filter((j) => !NON_PR_IF.test(j.if ?? '') && playwrightRun(j) !== '')
    .map((j) => playwrightRun(j));
  assert.ok(runs.length > 0, `${wf.file} runs no Playwright on pull requests`);
  for (const run of runs) assert.ok(run.includes(`--grep ${tag}`), `a pull-request Playwright run lacks "--grep ${tag}"`);
});
