import { existsSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import {
  actionRefs,
  checkNameFor,
  eventContexts,
  hasTrigger,
  isPinnedToSha,
  loadWorkflow,
  runScripts,
  runStepScript,
  stubCommands,
  triggersOnBranch,
  type WorkflowJob,
} from '../../../support/workflowContract';

/** The whole suite: every event but a pull request, and a ready pull request into main (the release gate, #944). */
const FULL_SUITE_EVENTS =
  "github.event_name != 'pull_request' || (github.base_ref == 'main' && github.event.pull_request.draft != true)";
/** #944: and not on a night when develop did not change since the last successful nightly run (job `nightly`). */
const FULL_SUITE_IF = `\${{ !cancelled() && needs.nightly.outputs.run != 'false' && (${FULL_SUITE_EVENTS}) }}`;
const LOCAL_SUPABASE_START = 'supabase start -x studio,imgproxy,edge-runtime,logflare,vector,supavisor';

type MatrixJob = WorkflowJob & {
  'timeout-minutes'?: number;
  strategy?: { 'fail-fast'?: boolean; matrix?: { shard?: unknown[] } };
};

function jobScripts(job: WorkflowJob | undefined): string {
  return (job?.steps ?? []).map((s) => s.run ?? '').join('\n');
}

describe('PR E2E local Supabase contract', () => {
  const wf = loadWorkflow('e2e.yml');
  const prJob = wf.jobs['e2e-smoke'];
  const scripts = runScripts(wf).join('\n');

  it('runs PR smoke tests against a local Supabase stack', () => {
    expect(prJob, 'e2e-smoke job').toHaveProperty('steps');
    expect(hasTrigger(wf, 'pull_request')).toBe(true);
    // #944: only pull requests into develop; a pull request into main runs the whole suite.
    expect(prJob?.if).toBe("github.event_name == 'pull_request' && github.base_ref == 'develop'");
    expect(actionRefs(wf).some((ref) => ref.startsWith('supabase/setup-cli@'))).toBe(true);
    expect(scripts).toContain(LOCAL_SUPABASE_START);
    expect(scripts).toContain('supabase db reset');
    expect(scripts).toContain('supabase status -o env');
    expect(scripts).toContain('NEXT_PUBLIC_SUPABASE_URL');
    expect(scripts).toContain('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
    expect(jobScripts(prJob)).toContain('npx playwright test --grep @smoke');
  });

  it('does not detect or skip PR smoke tests for missing staging secrets', () => {
    expect(wf.raw).not.toContain('Check staging secrets availability');
    expect(wf.raw).not.toContain('skipping E2E');
    expect(wf.raw).not.toMatch(/\be2e:\n[\s\S]*secrets_available/);
  });

  it('only references step outputs of steps that exist in the same job', () => {
    for (const [name, job] of Object.entries(wf.jobs)) {
      const ids = new Set((job.steps ?? []).map((s) => s.id).filter(Boolean));
      const refs = [...JSON.stringify(job.steps ?? []).matchAll(/steps\.([A-Za-z0-9_-]+)\./g)].map((m) => m[1]);
      for (const ref of refs) expect(ids, `${name} references steps.${ref}`).toContain(ref);
    }
  });

  it('pins every third-party action to a full commit SHA', () => {
    expect(actionRefs(wf).length).toBeGreaterThan(0);
    expect(actionRefs(wf).every(isPinnedToSha)).toBe(true);
  });

  it('keeps workflow permissions minimal', () => {
    expect(wf.permissions).toEqual({ contents: 'read' });
  });
});

// Story 10.1.14 (#797): the whole Playwright suite runs in CI against local Supabase.
describe('Full E2E suite against local Supabase (#797)', () => {
  const wf = loadWorkflow('e2e.yml');
  const full = wf.jobs['e2e-full'] as MatrixJob | undefined;
  const merge = wf.jobs['merge-reports'] as MatrixJob | undefined;
  const fullScripts = jobScripts(full);

  // #933: nightly and on demand; not on every push to develop.
  // #944: not on a push to main either: the pull request into main already ran the whole suite on the same tree.
  it('runs on schedule and on workflow_dispatch, never on a push', () => {
    expect(hasTrigger(wf, 'schedule')).toBe(true);
    expect(hasTrigger(wf, 'workflow_dispatch')).toBe(true);
    expect(hasTrigger(wf, 'push')).toBe(false);
    expect(triggersOnBranch(wf, 'push', 'main')).toBe(false);
    expect(triggersOnBranch(wf, 'push', 'develop')).toBe(false);
  });

  it('defines an e2e-full job that runs on a ready pull request into main, never on one into develop', () => {
    expect(full, 'e2e-full job').toHaveProperty('steps');
    expect(full?.if).toBe(FULL_SUITE_IF);
  });

  // #944: without a push trigger there is no Release Please commit to recognise any more.
  it('reads no commit message (no push event left to skip)', () => {
    expect(wf.raw).not.toContain('head_commit');
  });

  it('runs the whole suite (no @smoke filter, no @headed projects) against a local Supabase stack', () => {
    const run = (full?.steps ?? []).find((s) => /playwright test/.test(s.run ?? ''))?.run ?? '';
    expect(run).toContain('npx playwright test');
    expect(run).not.toContain('--grep');
    expect(run).toContain('--project=chromium-desktop-headless');
    expect(run).toContain('--project=mobile-chrome-headless');
    expect(run).not.toContain('-headed');
    expect(fullScripts).toContain(LOCAL_SUPABASE_START);
    expect(fullScripts).toContain('supabase db reset');
    expect(fullScripts).toContain('supabase status -o env');
  });

  it('reads no deployment or hosted-database secret anywhere in the workflow', () => {
    expect(wf.raw).not.toMatch(/secrets\./);
    expect(wf.raw).not.toMatch(/STAGING|SUPABASE_DB_PASSWORD|E2E_BASE_URL|VERCEL/);
    expect(full?.environment).toBeUndefined();
  });

  it('has no hosted E2E job any more (#289: nothing left that could silently skip)', () => {
    expect(wf.jobs['e2e-hosted']).toBeUndefined();
  });

  it('shards the suite over four runners without fail-fast', () => {
    expect(full?.strategy?.['fail-fast']).toBe(false);
    expect(full?.strategy?.matrix?.shard).toEqual([1, 2, 3, 4]);
    expect(fullScripts).toContain('--shard=${{ matrix.shard }}/${{ strategy.job-total }}');
    expect(fullScripts).toContain('--reporter=blob');
    expect(full?.['timeout-minutes']).toBeGreaterThan(0);
  });

  it('uploads one blob report per shard, even when tests fail', () => {
    const upload = (full?.steps ?? []).find((s) => s.uses?.startsWith('actions/upload-artifact@'));
    expect(upload?.if).toBe('${{ !cancelled() }}');
    expect(upload?.with?.name).toBe('blob-report-${{ matrix.shard }}');
  });

  it('merges the shard reports into one uploaded HTML report', () => {
    expect(merge, 'merge-reports job').toHaveProperty('steps');
    expect(merge?.needs).toEqual(['e2e-full']);
    // Also after failed shards (that is when the report matters); never when the whole suite did not run.
    expect(merge?.if).toBe("${{ !cancelled() && needs.e2e-full.result != 'skipped' }}");
    const steps = merge?.steps ?? [];
    const download = steps.find((s) => s.uses?.startsWith('actions/download-artifact@'));
    expect(download?.with?.pattern).toBe('blob-report-*');
    expect(download?.with?.['merge-multiple']).toBe(true);
    expect(jobScripts(merge)).toMatch(/npx playwright merge-reports --reporter html \S+/);
    const upload = steps.find((s) => s.uses?.startsWith('actions/upload-artifact@'));
    expect(upload?.with?.name).toBe('playwright-report-full');
    expect(String(upload?.with?.path)).toMatch(/^reports\/playwright\/html\/?$/);
  });

  it('cancels only an older pull request run; schedule and manual runs are never cancelled', () => {
    const doc = parse(wf.raw) as { concurrency?: { group?: string; 'cancel-in-progress'?: unknown } };
    // Schedule and dispatch runs get a group of their own (run_id), so no newer
    // run can cancel them, not even while they are still pending.
    expect(doc.concurrency?.group).toBe(
      "e2e-${{ github.event_name }}-${{ github.ref }}-${{ (github.event_name == 'schedule' || github.event_name == 'workflow_dispatch') && github.run_id || 'latest' }}",
    );
    expect(doc.concurrency?.['cancel-in-progress']).toBe(
      "${{ github.event_name == 'pull_request' }}",
    );
  });
});

/**
 * Release gate (#944). The required check `e2e` comes from one job (`e2e-gate`) that waits for the run the pull request needs: the
 * `@smoke` job on a pull request into develop, the four shards of the whole suite on one into main. A job whose needs
 * failed or were cancelled is skipped by default, and GitHub counts a skipped required check as passing. So the gate
 * job always runs (`always()`), and its one step, which also always runs, fails unless that run succeeded.
 */
describe('Required check e2e: the right run, and never a false green (#944)', () => {
  const wf = loadWorkflow('e2e.yml');
  const gate = wf.jobs['e2e-gate'] as WorkflowJob & { 'continue-on-error'?: unknown; 'timeout-minutes'?: number };
  const step = gate?.steps?.[0];
  const ENV = {
    BASE_REF: '${{ github.base_ref }}',
    DRAFT: '${{ github.event.pull_request.draft }}',
    SMOKE: '${{ needs.e2e-smoke.result }}',
    FULL: '${{ needs.e2e-full.result }}',
  };
  const verdict = (env: Partial<Record<keyof typeof ENV, string>>) =>
    runStepScript(step?.run ?? 'exit 99', { BASE_REF: '', DRAFT: 'false', SMOKE: '', FULL: '', ...env }).status;

  it('is the only job that reports the check name e2e, only on a ready pull request, under e2e (draft) on a draft', () => {
    // B1: a skipped job still reports a check under its name; outside a pull request that name must not be "e2e".
    expect(wf.jobs['e2e'], 'no job id e2e: a job without a name reports its id').toBeUndefined();
    expect(gate?.name).toBe(
      "${{ github.event_name != 'pull_request' && 'e2e gate (pull requests only)' || github.event.pull_request.draft == true && 'e2e (draft)' || 'e2e' }}",
    );
    for (const { label, github } of eventContexts(wf)) {
      const ready = github.event_name === 'pull_request' && !(github.event.pull_request as { draft: boolean }).draft;
      for (const [id, job] of Object.entries(wf.jobs)) {
        const name = checkNameFor(id, job, github);
        expect(name === 'e2e', `${id} on ${label} reports "${name}"`).toBe(ready && id === 'e2e-gate');
      }
    }
  });

  it('waits for the smoke job and the whole suite, and always runs on a pull request', () => {
    expect([...([] as string[]).concat(gate?.needs ?? [])].sort()).toEqual(['e2e-full', 'e2e-smoke']);
    expect(gate?.if).toBe("${{ always() && github.event_name == 'pull_request' }}");
    expect(gate?.['continue-on-error']).toBeUndefined();
    expect(gate?.['timeout-minutes']).toBeGreaterThan(0);
  });

  it('decides in one step that always runs and reads its inputs from env only', () => {
    expect(gate?.steps).toHaveLength(1);
    expect(step?.if).toBe('always()');
    expect(step?.uses).toBeUndefined();
    expect(step?.['continue-on-error']).toBeUndefined();
    expect(step?.env).toEqual(ENV);
    expect(step?.run).not.toContain('${{');
  });

  it.each(['success'])('passes a pull request into develop whose smoke run ended %s', (result) => {
    expect(verdict({ BASE_REF: 'develop', SMOKE: result, FULL: 'skipped' })).toBe(0);
  });

  it.each(['failure', 'cancelled', 'skipped', ''])('fails a pull request into develop whose smoke run ended "%s"', (result) => {
    expect(verdict({ BASE_REF: 'develop', SMOKE: result, FULL: 'skipped' })).toBe(1);
  });

  it('passes a pull request into main only when every shard of the whole suite succeeded', () => {
    expect(verdict({ BASE_REF: 'main', SMOKE: 'skipped', FULL: 'success' })).toBe(0);
  });

  it.each(['failure', 'cancelled', 'skipped', ''])('fails a pull request into main whose whole suite ended "%s"', (result) => {
    // A green smoke run never stands in for the whole suite.
    expect(verdict({ BASE_REF: 'main', SMOKE: 'success', FULL: result })).toBe(1);
  });

  it('fails a pull request into any other branch', () => {
    expect(verdict({ BASE_REF: 'feat/x', SMOKE: 'success', FULL: 'success' })).toBe(1);
  });

  it('lets a draft pass under its own name: the ready pull request runs again under e2e', () => {
    expect(verdict({ BASE_REF: 'main', DRAFT: 'true', FULL: 'skipped' })).toBe(0);
    expect(verdict({ BASE_REF: 'develop', DRAFT: 'true', SMOKE: 'failure' })).toBe(0);
  });
});

/**
 * Review finding S2 (#944): checks belong to a commit. A pull request opened into develop (smoke run, `e2e` green) and
 * then retargeted to main without a new push keeps its smoke-only `e2e`. So main also requires `e2e-release`, which
 * only the gate job `e2e-release-gate` reports, only on a ready pull request into main, and only green when every shard of
 * the whole suite succeeded. It always runs there (`always()`); a failed, cancelled or skipped suite fails it.
 */
describe('Required check e2e-release: only the whole suite of a ready pull request into main (#944 S2)', () => {
  const wf = loadWorkflow('e2e.yml');
  const gate = wf.jobs['e2e-release-gate'] as WorkflowJob & { 'continue-on-error'?: unknown; 'timeout-minutes'?: number };
  const step = gate?.steps?.[0];
  const ENV = {
    BASE_REF: '${{ github.base_ref }}',
    DRAFT: '${{ github.event.pull_request.draft }}',
    FULL: '${{ needs.e2e-full.result }}',
  };
  const verdict = (env: Partial<Record<keyof typeof ENV, string>>) =>
    runStepScript(step?.run ?? 'exit 99', { BASE_REF: 'main', DRAFT: 'false', FULL: '', ...env }).status;

  it('reports e2e-release only on a ready pull request into main, e2e-release (draft) on a draft into main', () => {
    for (const { label, github } of eventContexts(wf)) {
      const pr = github.event_name === 'pull_request';
      const draft = pr && (github.event.pull_request as { draft: boolean }).draft;
      for (const [id, job] of Object.entries(wf.jobs)) {
        const name = checkNameFor(id, job, github);
        expect(name === 'e2e-release', `${id} on ${label} reports "${name}"`).toBe(id === 'e2e-release-gate' && pr && github.base_ref === 'main' && !draft);
      }
      const name = checkNameFor('e2e-release-gate', gate, github);
      if (pr && github.base_ref === 'main' && draft) expect(name, label).toBe('e2e-release (draft)');
      if (!(pr && github.base_ref === 'main')) expect(name, label).not.toMatch(/^e2e-release( \(draft\))?$/);
    }
  });

  it('waits for the whole suite and always runs on a ready pull request into main', () => {
    expect(gate?.needs).toEqual(['e2e-full']);
    expect(gate?.if).toBe(
      "${{ always() && github.event_name == 'pull_request' && github.base_ref == 'main' && github.event.pull_request.draft != true }}",
    );
    expect(gate?.['continue-on-error']).toBeUndefined();
    expect(gate?.['timeout-minutes']).toBeGreaterThan(0);
  });

  it('decides in one step that always runs and reads its inputs from env only', () => {
    expect(gate?.steps).toHaveLength(1);
    expect(step?.if).toBe('always()');
    expect(step?.uses).toBeUndefined();
    expect(step?.['continue-on-error']).toBeUndefined();
    expect(step?.env).toEqual(ENV);
    expect(step?.run).not.toContain('${{');
  });

  it('passes only when every shard of the whole suite succeeded', () => {
    expect(verdict({ FULL: 'success' })).toBe(0);
  });

  it.each(['failure', 'cancelled', 'skipped', ''])('fails when the whole suite ended "%s"', (result) => {
    expect(verdict({ FULL: result })).toBe(1);
  });

  it('fails on a pull request into any other branch, and never passes a draft', () => {
    expect(verdict({ BASE_REF: 'develop', FULL: 'success' })).toBe(1);
    expect(verdict({ DRAFT: 'true', FULL: 'success' })).toBe(1);
  });
});

/**
 * Nightly at 03:00 Brussels winter time (#944): the whole suite on develop, but not when develop did not change since
 * the last successful nightly run. Job `nightly` asks the Actions API; any error or doubt runs the suite (fail closed).
 */
describe('Nightly whole suite, skipped when develop did not change (#944)', () => {
  const wf = loadWorkflow('e2e.yml');
  const nightly = wf.jobs['nightly'] as WorkflowJob & { outputs?: Record<string, string>; 'timeout-minutes'?: number };
  const full = wf.jobs['e2e-full'];
  const step = nightly?.steps?.find((s) => s.id === 'last');
  const SHA = 'a'.repeat(40);

  /** Runs the step with a stub gh that logs its arguments, prints `out` and exits with `code`. */
  function decide(out: string, code = 0) {
    const log = path.join(tmpdir(), `gh-${process.pid}-${Math.random().toString(36).slice(2)}.log`);
    const stub = stubCommands({ gh: `echo "$*" >> "${log}"\nprintf '%s\\n' "${out}"\nexit ${code}` });
    try {
      const result = runStepScript(step?.run ?? 'exit 99', { GH_TOKEN: 't', GH_REPO: 'owner/repo', HEAD_SHA: SHA }, stub.dir);
      return { ...result, calls: existsSync(log) ? readFileSync(log, 'utf8') : '' };
    } finally {
      stub.cleanup();
      rmSync(log, { force: true });
    }
  }

  it('fires at 02:00 UTC (03:00 in Brussels in winter)', () => {
    expect((wf.on.schedule as { cron: string }[]).map((s) => s.cron)).toEqual(['0 2 * * *']);
  });

  it('decides in a schedule-only job with read access to Actions and nothing else', () => {
    expect(nightly?.if).toBe("github.event_name == 'schedule'");
    expect(nightly?.permissions).toEqual({ actions: 'read' });
    expect(nightly?.outputs).toEqual({ run: '${{ steps.last.outputs.run }}' });
    expect(nightly?.['timeout-minutes']).toBeGreaterThan(0);
    expect(nightly?.steps).toHaveLength(1);
    expect(step?.env).toEqual({ GH_TOKEN: '${{ github.token }}', GH_REPO: '${{ github.repository }}', HEAD_SHA: '${{ github.sha }}' });
    expect(step?.run).not.toContain('${{');
  });

  it('makes the whole suite wait for that decision and skip only on run=false', () => {
    expect(full?.needs).toEqual(['nightly']);
    expect(full?.if).toBe(FULL_SUITE_IF);
  });

  it('asks for the last successful scheduled run of e2e.yml on develop', () => {
    const { calls } = decide(SHA);
    expect(calls).toMatch(/^run list /);
    for (const arg of ['--workflow e2e.yml', '--event schedule', '--status success', '--branch develop', '--limit 1', '--json headSha']) {
      expect(calls).toContain(arg);
    }
  });

  it('skips when that run tested the same develop commit', () => {
    expect(decide(SHA)).toMatchObject({ status: 0, outputs: { run: 'false' } });
  });

  it('runs when develop moved on since that run', () => {
    expect(decide('b'.repeat(40))).toMatchObject({ status: 0, outputs: { run: 'true' } });
  });

  it('runs when there was no successful nightly run yet', () => {
    expect(decide('')).toMatchObject({ status: 0, outputs: { run: 'true' } });
  });

  it('runs when the Actions API cannot be asked (fail closed)', () => {
    expect(decide(SHA, 1)).toMatchObject({ status: 0, outputs: { run: 'true' } });
  });
});
