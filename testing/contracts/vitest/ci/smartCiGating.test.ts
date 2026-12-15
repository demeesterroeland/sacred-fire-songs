import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CHANGED_SCOPE_RUN,
  checkNameFor,
  skippedCheckNameFor,
  eventContexts,
  loadWorkflow,
  REPO_ROOT,
  WORKFLOW_DIR,
  type EventContext,
  type Workflow,
  type WorkflowJob,
  type WorkflowStep,
} from '../../../support/workflowContract';

/**
 * Smart CI gating (Chore 12.1.3, #934): docs-only and draft pull requests skip the heavy steps of
 * db, build and e2e, and docs-only develop pushes skip the image build.
 *
 * A required check must always report: never workflow-level `paths-ignore` (the check would stay
 * Pending) and never a job-level `if` that skips a required job (GitHub counts a skipped job as
 * passing). The job always runs; its first steps ask scripts/cicd/lib/changedScope.mjs, and every
 * later step is guarded by its output.
 */
const GUARD = "steps.scope.outputs.heavy != 'false'";

type Job = WorkflowJob & { name?: string };

/** The only conditions a step after the classifier may have: GUARD, alone or after a status check. */
const ALLOWED_IFS = [
  GUARD,
  `always() && ${GUARD}`,
  `failure() && steps.supabase.outcome == 'failure' && ${GUARD}`,
  `\${{ !cancelled() && ${GUARD} }}`,
  `\${{ !cancelled() && steps.seed.outcome == 'success' && ${GUARD} }}`,
  `${GUARD} && (github.event_name == 'release' || startsWith(github.ref, 'refs/tags/v'))`,
];

const steps = (job: WorkflowJob | undefined): WorkflowStep[] => job?.steps ?? [];
const scopeIndex = (job: WorkflowJob | undefined) => steps(job).findIndex((s) => s.id === 'scope');
const scopeStep = (job: WorkflowJob | undefined) => steps(job)[scopeIndex(job)];
const after = (job: WorkflowJob | undefined) => steps(job).slice(scopeIndex(job) + 1);
const before = (job: WorkflowJob | undefined) => steps(job).slice(0, Math.max(scopeIndex(job), 0));
const label = (s: WorkflowStep) => s.name ?? s.uses ?? s.run ?? 'step';

/** Shared contract of a gated job: classifier first, every later step guarded. */
function expectGated(wf: Workflow, jobId: string, skipOn: string, heavy: RegExp[]) {
  const job = wf.jobs[jobId] as Job | undefined;
  expect(job, `${wf.file} ${jobId}`).toHaveProperty('steps');
  expect(scopeIndex(job), `${jobId} has a step with id "scope"`).toBeGreaterThan(-1);

  const scope = scopeStep(job);
  // The base copy of the classifier, never the one the change brings (review S1).
  expect(scope?.run).toBe(CHANGED_SCOPE_RUN);
  expect(scope?.if, 'the classifier itself always runs').toBeUndefined();
  expect(scope?.env).toMatchObject({ EVENT_NAME: '${{ github.event_name }}', SCOPE_SKIP_ON: skipOn });

  // The classifier needs the parents of the checked-out commit.
  const checkout = before(job).find((s) => s.uses?.startsWith('actions/checkout@'));
  expect(checkout?.with?.['fetch-depth'], `${jobId} checkout fetch-depth`).toBe(2);

  // Nothing heavy and no npm cache before the classifier (an unused npm cache would be saved empty).
  for (const s of before(job)) {
    for (const pattern of heavy) expect(s.run ?? '', label(s)).not.toMatch(pattern);
    if (s.uses?.startsWith('actions/setup-node@')) expect(s.with?.cache, label(s)).toBeUndefined();
  }
  // Exact conditions (review S2): a guard that only contains GUARD would accept `GUARD && false`.
  for (const s of after(job)) expect(ALLOWED_IFS, `${jobId}: "${label(s)}" has the condition ${s.if}`).toContain(s.if);

  // A skipped or failed need, or an allowed failure, would let the required check pass without its run (review S2).
  expect(job?.needs, `${jobId} needs`).toBeUndefined();
  expect((job as Record<string, unknown>)['continue-on-error'], `${jobId} continue-on-error`).toBeUndefined();
  for (const s of steps(job)) expect(s['continue-on-error'], `${jobId}: "${label(s)}" continue-on-error`).toBeUndefined();

  const later = after(job).map((s) => s.run ?? '').join('\n');
  for (const pattern of heavy) expect(later).toMatch(pattern);
}

describe('ci.yml: db and build skip their heavy steps on a docs-only pull request', () => {
  const wf = loadWorkflow('ci.yml');

  it.each([
    ['db', [/npm ci/, /supabase start/, /npm run test:db/, /npm run test:bdd:seed/, /db:schema -- --check/]],
    ['build', [/npm ci/, /npm run build/]],
  ] as const)('%s asks the classifier first and guards every later step', (jobId, heavy) => {
    expectGated(wf, jobId, 'pull_request', [...heavy]);
  });

  it.each(['db', 'build'])('%s has no job-level condition (a skipped required job would count as passing)', (jobId) => {
    expect(wf.jobs[jobId]?.if).toBeUndefined();
  });

  it('passes the head of the pull request to the classifier', () => {
    for (const jobId of ['db', 'build']) {
      expect(scopeStep(wf.jobs[jobId])?.env?.PR_HEAD_SHA).toBe('${{ github.event.pull_request.head.sha }}');
    }
  });

  it.each(['lint', 'typecheck', 'unit', 'bdd', 'pipeline', 'isolation'])(
    '%s always runs in full (docs contract tests, lint, pipeline and isolation still run on docs PRs)',
    (jobId) => {
      expect(JSON.stringify(wf.jobs[jobId] ?? {})).not.toContain('steps.scope');
    },
  );

  it('has no paths filter on any trigger (a required check would stay Pending)', () => {
    expect(wf.raw).not.toMatch(/paths(-ignore)?:/);
  });
});

// #944: the required check e2e comes from the gate job `e2e-gate`, which waits for the gated smoke job `e2e-smoke` on a
// pull request into develop (e2eCi.test.ts pins the gate). The smoke job is not a required check itself.
describe('e2e.yml: the smoke job behind the e2e check skips Playwright on a docs-only pull request', () => {
  const wf = loadWorkflow('e2e.yml');

  it('e2e-smoke asks the classifier first and guards every later step', () => {
    expectGated(wf, 'e2e-smoke', 'pull_request', [/npm ci/, /supabase start/, /playwright install/, /npx playwright test --grep @smoke/]);
    expect(scopeStep(wf.jobs['e2e-smoke'])?.env?.PR_HEAD_SHA).toBe('${{ github.event.pull_request.head.sha }}');
  });

  it('runs e2e-smoke on every pull request into develop', () => {
    expect(wf.jobs['e2e-smoke']?.if).toBe("github.event_name == 'pull_request' && github.base_ref == 'develop'");
  });

  it('never gates the gate job or the whole suite (pull request into main, schedule, dispatch)', () => {
    for (const jobId of ['e2e-gate', 'nightly', 'e2e-full', 'merge-reports']) {
      expect(wf.jobs[jobId], jobId).toHaveProperty('steps');
      expect(JSON.stringify(wf.jobs[jobId]), jobId).not.toContain('steps.scope');
    }
  });

  it('has no paths filter on any trigger', () => {
    expect(wf.raw).not.toMatch(/paths(-ignore)?:/);
  });
});

describe('docker.yml: a docs-only merge into develop builds no image', () => {
  const wf = loadWorkflow('docker.yml');
  const SKIP_ON_DEVELOP_PUSH = "${{ steps.previous.outputs.built == 'true' && 'push' || 'none' }}";

  it('asks the classifier first; only a push to develop may skip, everything else builds', () => {
    expectGated(wf, 'build', SKIP_ON_DEVELOP_PUSH, []);
    expect(scopeStep(wf.jobs.build)?.env?.PUSH_BEFORE).toBe('${{ github.event.before }}');
  });

  it('logs in, builds and pushes only after the classifier', () => {
    const uses = after(wf.jobs.build).map((s) => s.uses ?? '');
    expect(uses.filter((u) => u.startsWith('docker/build-push-action@'))).toHaveLength(2);
    expect(uses.some((u) => u.startsWith('docker/login-action@'))).toBe(true);
    expect(before(wf.jobs.build).some((s) => s.uses?.startsWith('docker/'))).toBe(false);
  });
});

// A newer develop push cancels an older image build (docker.yml concurrency). When the newer push is
// docs-only it must not skip, or :develop would stay on the commit before the cancelled code change.
describe('docker.yml: a docs-only develop push skips only when the previous commit got its image', () => {
  const wf = loadWorkflow('docker.yml');
  const job = wf.jobs.build as Job & { permissions?: Record<string, string> };
  const previous = before(job).find((s) => s.id === 'previous');

  it('asks GitHub whether the image run of the previous develop commit succeeded', () => {
    expect(previous?.id, 'a step with id "previous" before the classifier').toBe('previous');
    expect(previous?.if).toBe("github.event_name == 'push' && github.ref == 'refs/heads/develop'");
    expect(previous?.env).toMatchObject({ BEFORE: '${{ github.event.before }}', GH_TOKEN: '${{ github.token }}' });
    expect(previous?.run).toContain('actions/workflows/docker.yml/runs?head_sha=$BEFORE&status=success');
    expect(job.permissions).toMatchObject({ actions: 'read' });
  });

  it('lets the classifier skip only when it did (any doubt builds)', () => {
    expect(scopeStep(job)?.env?.SCOPE_SKIP_ON).toBe("${{ steps.previous.outputs.built == 'true' && 'push' || 'none' }}");
  });
});

/**
 * Draft pull requests (#934). A draft skips the heavy steps of db, build and e2e, and those jobs then
 * report under another check name ("db (draft)"), so the required check "db" is not satisfied by a
 * draft run. Marking the pull request ready for review starts a full run under the required names.
 * GitHub never merges a draft, and the required checks stay "Expected" until a full run on that head
 * reports them: no draft run can ever stand in for db, build or e2e.
 */
const DRAFT_EXPR = "github.event.pull_request.draft == true";
const draftName = (jobId: string) => `\${{ ${DRAFT_EXPR} && '${jobId} (draft)' || '${jobId}' }}`;
const prContext = (base: string, draft: boolean): EventContext => ({
  event_name: 'pull_request',
  ref: 'refs/pull/1/merge',
  base_ref: base,
  event: { pull_request: { draft, number: 1, head: { repo: { fork: false } } } },
});

// [job id → required check it reports], [job whose classifier reads the draft flag]: e2e-gate reports, e2e-smoke classifies (#944).
describe.each([
  ['ci.yml', { db: 'db', build: 'build' }, { db: 'db', build: 'build' }],
  ['e2e.yml', { 'e2e-gate': 'e2e' }, { 'e2e-gate': 'e2e-smoke' }],
] as const)('%s: draft pull requests', (file, checkOf, classifierOf) => {
  const wf = loadWorkflow(file);
  const jobIds = Object.keys(checkOf);

  it('runs again when a draft is marked ready for review (and on opened, synchronize, reopened)', () => {
    const pr = wf.on.pull_request as { types?: string[] } | null;
    expect([...(pr?.types ?? [])].sort()).toEqual(['opened', 'ready_for_review', 'reopened', 'synchronize']);
  });

  it.each(jobIds)('%s reports under another name than its required check while the pull request is a draft', (jobId) => {
    const check = (checkOf as Record<string, string>)[jobId];
    const job = wf.jobs[jobId] as Job;
    for (const base of ['develop', 'main']) {
      expect(checkNameFor(jobId, job, prContext(base, true)), `draft into ${base}`).toBe(`${check} (draft)`);
      expect(checkNameFor(jobId, job, prContext(base, false)), `ready into ${base}`).toBe(check);
    }
  });

  it('ci.yml spells the draft name the same way for db and build', () => {
    if (file !== 'ci.yml') return;
    for (const jobId of jobIds) expect((wf.jobs[jobId] as Job).name).toBe(draftName(jobId));
  });

  it.each(jobIds)('%s tells the classifier whether the pull request is a draft, from the same field', (jobId) => {
    const classifier = (classifierOf as Record<string, string>)[jobId];
    expect(scopeStep(wf.jobs[classifier])?.env?.PR_DRAFT).toBe('${{ github.event.pull_request.draft }}');
  });

  it('cancels an older run of the same pull request, so a draft run never outlives the ready run', () => {
    const doc = wf.raw;
    expect(doc).toMatch(/cancel-in-progress: (true|\$\{\{ github\.event_name == 'pull_request' \}\})/);
  });
});

describe('draft names never touch the other required checks', () => {
  it.each([
    ['ci.yml', ['lint', 'typecheck', 'unit', 'bdd', 'pipeline', 'isolation']],
    ['pr-lint.yml', ['pr-policy']],
  ] as const)('%s keeps the job ids as check names', (file, jobIds) => {
    const wf = loadWorkflow(file);
    for (const jobId of jobIds) expect((wf.jobs[jobId] as Job).name, jobId).toBeUndefined();
  });
});

/** Required check names per protected branch, read from the rulesets. */
const rulesetDir = path.join(REPO_ROOT, '.github/rulesets');
const requiredOn = Object.fromEntries(
  readdirSync(rulesetDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const ruleset = JSON.parse(readFileSync(path.join(rulesetDir, f), 'utf8')) as {
        conditions?: { ref_name?: { include?: string[] } };
        rules?: { type: string; parameters?: { required_status_checks?: { context: string }[] } }[];
      };
      const branch = (ruleset.conditions?.ref_name?.include ?? [''])[0].replace('refs/heads/', '');
      const contexts = (ruleset.rules ?? []).flatMap((r) => r.parameters?.required_status_checks?.map((c) => c.context) ?? []);
      return [branch, new Set(contexts)];
    }),
) as Record<string, Set<string>>;
const required = new Set(Object.values(requiredOn).flatMap((s) => [...s]));

/**
 * Review finding S3 (#934): a check is matched by name only. A job in another workflow that reports a
 * required check name (docker.yml's job "build", green and empty on a docs-only develop push) sits next
 * to the real one and can satisfy it. Only ci.yml, e2e.yml and pr-lint.yml may report a required name.
 */
describe('only the gate workflows report a required check name', () => {
  const others = readdirSync(WORKFLOW_DIR).filter((f) => /\.ya?ml$/.test(f) && !['ci.yml', 'e2e.yml', 'pr-lint.yml'].includes(f));

  it('reads the required checks from the rulesets', () => {
    expect([...required]).toEqual(expect.arrayContaining(['db', 'build', 'e2e', 'pr-policy']));
    expect(Object.keys(requiredOn).sort()).toEqual(['develop', 'main']);
  });

  it.each(others)('%s reports no required check name', (file) => {
    const wf = loadWorkflow(file);
    for (const { label, github } of eventContexts(wf)) {
      for (const [jobId, job] of Object.entries(wf.jobs)) {
        const checkName = checkNameFor(jobId, job as Job, github);
        expect(required.has(checkName), `${file} job ${jobId} reports the required check "${checkName}" on ${label}`).toBe(false);
      }
    }
  });

  it('names the docker.yml image job "image"', () => {
    expect((loadWorkflow('docker.yml').jobs.build as Job).name).toBe('image');
  });
});

/**
 * Review finding B1 (#944): GitHub also creates a check run for a skipped job, under the job's name, and counts a
 * skipped required check as passing. The schedule run of e2e.yml on develop reported a skipped "e2e" on the develop
 * head, which then satisfied the promotion pull request (same head) before its own gate had reported. So every job
 * name is evaluated per event: a required name may only come from a run that really decides it.
 * - e2e.yml: only on a ready pull request (schedule, dispatch and drafts never).
 * - pr-lint.yml: on every pull request (pr-policy runs in full on a draft too).
 * - ci.yml: also on push and dispatch, where every job runs in full (db and build skip their heavy steps only on a
 *   pull request: SCOPE_SKIP_ON pull_request); db and build never under their required name on a draft.
 * - A name only main requires (e2e-release) only on a pull request into main: a pull request into develop that is
 *   retargeted to main without a new push keeps its checks.
 */
describe('a required check name only comes from a run that decides it (per event)', () => {
  const mainOnly = [...requiredOn.main].filter((c) => !requiredOn.develop.has(c));

  const allowed = (file: string, jobId: string, github: EventContext, name: string): boolean => {
    const isPr = github.event_name === 'pull_request';
    const draft = isPr && (github.event.pull_request as { draft?: boolean }).draft === true;
    if (mainOnly.includes(name) && !(isPr && github.base_ref === 'main')) return false;
    if (file === 'ci.yml') return !(draft && ['db', 'build'].includes(jobId));
    if (file === 'pr-lint.yml') return isPr;
    if (file === 'e2e.yml') return isPr && !draft;
    return false;
  };

  it.each(readdirSync(WORKFLOW_DIR).filter((f) => /\.ya?ml$/.test(f)))('%s', (file) => {
    const wf = loadWorkflow(file);
    for (const { label, github } of eventContexts(wf)) {
      for (const [jobId, job] of Object.entries(wf.jobs)) {
        const name = checkNameFor(jobId, job as Job, github);
        if (!required.has(name)) continue;
        expect(allowed(file, jobId, github, name), `${file} job ${jobId} reports the required check "${name}" on ${label}`).toBe(true);
      }
    }
  });

  // GitHub does not evaluate the name of a job its `if` skips: the check shows the expression text (seen live on #945).
  // That text must not be a required name either. Exception, older than #944: ci.yml's isolation job is skipped on a
  // pull request from a fork (forks cannot read the denylist secret); the maintainer's hooks and the push run cover it.
  it.each(readdirSync(WORKFLOW_DIR).filter((f) => /\.ya?ml$/.test(f)))('%s: a job its if can skip never reports a required name', (file) => {
    const wf = loadWorkflow(file);
    for (const [jobId, job] of Object.entries(wf.jobs)) {
      if ((job as Job).if === undefined || (file === 'ci.yml' && jobId === 'isolation')) continue;
      const name = skippedCheckNameFor(jobId, job as Job);
      expect(required.has(name), `${file} job ${jobId} reports "${name}" when skipped`).toBe(false);
    }
  });

  it.each(['schedule on develop', 'workflow_dispatch on develop', 'workflow_dispatch on main'])(
    'e2e.yml reports no required check name on %s',
    (label) => {
      const wf = loadWorkflow('e2e.yml');
      const ctx = eventContexts(wf).find((c) => c.label === label);
      expect(ctx?.label).toBe(label);
      const names = Object.entries(wf.jobs).map(([id, job]) => checkNameFor(id, job as Job, ctx!.github));
      expect(names.filter((n) => required.has(n))).toEqual([]);
    },
  );

  it('ci.yml never skips db or build on a push (a skipped required check would count as passing)', () => {
    const wf = loadWorkflow('ci.yml');
    for (const jobId of ['db', 'build']) {
      expect(wf.jobs[jobId]?.if, jobId).toBeUndefined();
      expect(scopeStep(wf.jobs[jobId])?.env?.SCOPE_SKIP_ON, jobId).toBe('pull_request');
    }
  });
});
