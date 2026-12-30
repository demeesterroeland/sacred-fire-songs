/**
 * Step definitions for testing/bdd/features/cicd/e2e-full-suite.feature (@ci-contract, #797, #944).
 * Run with: npm run test:bdd:ci
 */
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import type { SongBddWorld } from '../../support/world';
import { checkNameFor, eventContexts, loadWorkflow, readRepoJson, runStepScript, stubCommands, triggersOnBranch, type Workflow, type WorkflowJob } from '../../../support/workflowContract';

const LOCAL_SUPABASE = /supabase start\b[\s\S]*supabase db reset/;

type MatrixJob = WorkflowJob & { strategy?: { matrix?: { shard?: unknown[] } } };

interface E2eState {
  wf: Workflow;
  job?: string;
  base?: string;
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

/** Jobs that run `playwright test` without a grep filter: the whole suite. */
function fullJobs(wf: Workflow): string[] {
  return Object.entries(wf.jobs)
    .filter(([, job]) => playwrightRun(job) !== '' && !playwrightRun(job).includes('--grep'))
    .map(([name]) => name);
}

/**
 * #944: the whole suite runs on every event but a pull request, and on a ready pull request into main; nightly only when
 * job `nightly` did not say run=false.
 */
const FULL_SUITE_PR_CONDITION =
  "${{ !cancelled() && needs.nightly.outputs.run != 'false' && (github.event_name != 'pull_request' || (github.base_ref == 'main' && github.event.pull_request.draft != true)) }}";

/** The output `run` of the nightly decision when gh prints `out` and exits with `code`. */
function nightlyDecision(wf: Workflow, out: string, code = 0): string | undefined {
  const step = wf.jobs.nightly?.steps?.find((s) => s.id === 'last');
  assert.ok(step?.run, 'job nightly has no step "last"');
  const stub = stubCommands({ gh: `printf '%s\\n' "${out}"\nexit ${code}` });
  try {
    const result = runStepScript(step.run, { GH_TOKEN: 't', GH_REPO: 'owner/repo', HEAD_SHA: 'a'.repeat(40) }, stub.dir);
    assert.equal(result.status, 0, result.stderr);
    return result.outputs.run;
  } finally {
    stub.cleanup();
  }
}

When('the schedule fires at {string}', function (this: SongBddWorld, cron: string) {
  const { wf } = e2e(this);
  const crons = ((wf.on.schedule ?? []) as { cron: string }[]).map((s) => s.cron);
  assert.deepEqual(crons, [cron], `${wf.file} has the schedule ${crons.join(', ')}`);
});

Then('it is skipped when the last successful nightly run tested the same develop commit', function (this: SongBddWorld) {
  const { wf, job } = e2e(this);
  assert.equal(wf.jobs.nightly?.if, "github.event_name == 'schedule'");
  assert.deepEqual(([] as string[]).concat(wf.jobs[job ?? '']?.needs ?? []), ['nightly'], `${job} does not wait for nightly`);
  assert.equal(wf.jobs[job ?? '']?.if, FULL_SUITE_PR_CONDITION);
  assert.equal(nightlyDecision(wf, 'a'.repeat(40)), 'false', 'the same develop commit is tested again');
  assert.equal(nightlyDecision(wf, 'b'.repeat(40)), 'true', 'a new develop commit is not tested');
});

Then('it runs when that cannot be determined', function (this: SongBddWorld) {
  const { wf } = e2e(this);
  assert.equal(nightlyDecision(wf, ''), 'true', 'no successful nightly run yet, but the suite is skipped');
  assert.equal(nightlyDecision(wf, 'a'.repeat(40), 1), 'true', 'the Actions API failed, but the suite is skipped');
});

/**
 * The id of the job that reports a required check on a ready pull request into main (#944 review B1: the gate job is
 * `e2e-gate`, whose name is the required check only on a pull request). Exactly one job may report it.
 */
function gateJobId(wf: Workflow, check: string): string {
  const github = {
    event_name: 'pull_request',
    ref: 'refs/pull/1/merge',
    base_ref: 'main',
    event: { pull_request: { draft: false, number: 1, head: { repo: { fork: false } } } },
  };
  const ids = Object.entries(wf.jobs).filter(([id, j]) => checkNameFor(id, j, github) === check).map(([id]) => id);
  assert.equal(ids.length, 1, `${wf.file}: ${ids.length} jobs report the check "${check}" (${ids.join(', ')})`);
  return ids[0];
}

const gateJob = (wf: Workflow, check: string): WorkflowJob => wf.jobs[gateJobId(wf, check)];

/** The verdict of the job that reports a required check, for the results of the jobs it waits for. */
function verdict(job: WorkflowJob | undefined, env: Record<string, string>): number | null {
  const step = job?.steps?.[0];
  assert.equal(step?.if, 'always()', 'the deciding step of the gate job must always run');
  return runStepScript(step?.run ?? 'exit 99', { DRAFT: 'false', SMOKE: '', FULL: '', ...env }).status;
}

Then(
  'a job runs {string} without {string} on schedule and on workflow_dispatch',
  function (this: SongBddWorld, cmd: string, filter: string) {
    const s = e2e(this);
    const { wf } = s;
    for (const event of ['schedule', 'workflow_dispatch']) {
      assert.ok(Object.prototype.hasOwnProperty.call(wf.on, event), `${wf.file} has no ${event} trigger`);
    }
    const [job] = fullJobs(wf);
    assert.ok(job, `${wf.file} has no job running "${cmd}" without a grep filter`);
    assert.ok(!playwrightRun(wf.jobs[job]).includes(filter), `${job} still filters with "${filter}"`);
    assert.ok((wf.jobs[job].if ?? '').includes("github.event_name != 'pull_request'"), `${job} does not run outside pull requests`);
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
  const s = e2e(this);
  assert.ok(triggersOnBranch(s.wf, 'pull_request', 'develop'), `${s.wf.file} does not run on pull requests into develop`);
  s.base = 'develop';
});

Given('a pull request into main', function (this: SongBddWorld) {
  e2e(this).base = 'main';
});

When('the e2e workflow runs', function (this: SongBddWorld) {
  const { wf, base } = e2e(this);
  assert.ok(base && triggersOnBranch(wf, 'pull_request', base), `${wf.file} does not run on pull requests into ${base}`);
});

Then(
  'the required check {string} runs the whole suite, not only {string}',
  function (this: SongBddWorld, check: string, tag: string) {
    const s = e2e(this);
    const [full] = fullJobs(s.wf);
    assert.ok(full, `${s.wf.file} has no whole-suite job`);
    assert.ok(!playwrightRun(s.wf.jobs[full]).includes(`--grep ${tag}`), `${full} filters with ${tag}`);
    assert.equal(s.wf.jobs[full].if, FULL_SUITE_PR_CONDITION, `${full} does not run on a ready pull request into main`);
    const gate = gateJob(s.wf, check);
    assert.ok(([] as string[]).concat(gate?.needs ?? []).includes(full), `${check} does not wait for ${full}`);
    // Always runs on a ready pull request into main (e2e on every pull request, e2e-release only into main).
    assert.match(gate?.if ?? '', /^\$\{\{ always\(\) && github\.event_name == 'pull_request'( && github\.base_ref == 'main' && github\.event\.pull_request\.draft != true)? \}\}$/, `${check} can be skipped`);
    assert.equal(verdict(gate, { BASE_REF: 'main', SMOKE: 'skipped', FULL: 'success' }), 0, `${check} fails a green whole suite`);
    assert.notEqual(verdict(gate, { BASE_REF: 'main', SMOKE: 'success', FULL: 'skipped' }), 0, `a green ${tag} run stands in for the whole suite`);
    s.job = gateJobId(s.wf, check);
  },
);

Then('{string} fails when any shard fails or is cancelled', function (this: SongBddWorld, check: string) {
  const { wf } = e2e(this);
  for (const result of ['failure', 'cancelled', 'skipped']) {
    assert.notEqual(verdict(gateJob(wf, check), { BASE_REF: 'main', SMOKE: 'success', FULL: result }), 0, `${check} passes a whole suite that ended ${result}`);
  }
});

Then('only the {string} tests run', function (this: SongBddWorld, tag: string) {
  const { wf, base } = e2e(this);
  assert.equal(base, 'develop');
  const prJobs = Object.entries(wf.jobs).filter(([, j]) => (j.if ?? '').includes("github.base_ref == 'develop'"));
  assert.ok(prJobs.length > 0, `${wf.file} has no job for pull requests into develop`);
  const runs = prJobs.map(([, j]) => playwrightRun(j)).filter((r) => r !== '');
  assert.ok(runs.length > 0, `${wf.file} runs no Playwright on pull requests into develop`);
  for (const run of runs) assert.ok(run.includes(`--grep ${tag}`), `a pull-request Playwright run lacks "--grep ${tag}"`);
  // The whole suite admits a pull request only into main.
  for (const job of fullJobs(wf)) assert.equal(wf.jobs[job].if, FULL_SUITE_PR_CONDITION, `${job} may run on a pull request into develop`);
  // The required check follows the smoke run on a pull request into develop.
  assert.equal(verdict(gateJob(wf, 'e2e'), { BASE_REF: 'develop', SMOKE: 'success', FULL: 'skipped' }), 0);
  assert.notEqual(verdict(gateJob(wf, 'e2e'), { BASE_REF: 'develop', SMOKE: 'failure', FULL: 'success' }), 0);
});

Then(
  'only main requires {string}, and no run but a ready pull request into main reports it',
  function (this: SongBddWorld, check: string) {
    const { wf } = e2e(this);
    const required = (branch: string) =>
      readRepoJson<{ rules: { parameters?: { required_status_checks?: { context: string }[] } }[] }>(`.github/rulesets/${branch}.json`)
        .rules.flatMap((r) => r.parameters?.required_status_checks?.map((c) => c.context) ?? []);
    assert.ok(required('main').includes(check), `main does not require ${check}`);
    assert.ok(!required('develop').includes(check), `develop requires ${check}`);
    for (const { label, github } of eventContexts(wf)) {
      const readyIntoMain = github.event_name === 'pull_request' && github.base_ref === 'main' && !(github.event.pull_request as { draft: boolean }).draft;
      for (const [id, job] of Object.entries(wf.jobs)) {
        if (!readyIntoMain) assert.notEqual(checkNameFor(id, job, github), check, `${id} reports ${check} on ${label}`);
      }
    }
  },
);
