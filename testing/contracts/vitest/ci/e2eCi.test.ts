import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import {
  actionRefs,
  hasTrigger,
  isPinnedToSha,
  loadWorkflow,
  runScripts,
  triggersOnBranch,
  type WorkflowJob,
} from '../../../support/workflowContract';

const FULL_SUITE_IF =
  "github.event_name != 'pull_request' && !startsWith(github.event.head_commit.message, 'chore(main): release')";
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
  const prJob = wf.jobs['e2e'];
  const scripts = runScripts(wf).join('\n');

  it('runs PR smoke tests against a local Supabase stack', () => {
    expect(prJob, 'e2e job').toHaveProperty('steps');
    expect(hasTrigger(wf, 'pull_request')).toBe(true);
    expect(prJob?.if).toBe("github.event_name == 'pull_request'");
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

  // #933: nightly, on demand and on release; not on every push to develop.
  it('runs on schedule, on workflow_dispatch and on push to main, not on push to develop', () => {
    expect(hasTrigger(wf, 'schedule')).toBe(true);
    expect(hasTrigger(wf, 'workflow_dispatch')).toBe(true);
    expect(triggersOnBranch(wf, 'push', 'main')).toBe(true);
    expect(triggersOnBranch(wf, 'push', 'develop')).toBe(false);
    expect(triggersOnBranch(wf, 'push', 'feat/x')).toBe(false);
  });

  it('defines an e2e-full job that never runs on pull requests', () => {
    expect(full, 'e2e-full job').toHaveProperty('steps');
    expect(full?.if).toBe(FULL_SUITE_IF);
  });

  // #933 review: the Release Please commit only bumps the version and CHANGELOG;
  // the promotion merge right before it already ran the whole suite on main.
  it('skips the whole suite and its report on the Release Please commit', () => {
    expect(full?.if).toContain("!startsWith(github.event.head_commit.message, 'chore(main): release')");
    expect(merge?.if).toContain("!startsWith(github.event.head_commit.message, 'chore(main): release')");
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
    expect(merge?.if).toBe(`\${{ !cancelled() && ${FULL_SUITE_IF} }}`);
    const steps = merge?.steps ?? [];
    const download = steps.find((s) => s.uses?.startsWith('actions/download-artifact@'));
    expect(download?.with?.pattern).toBe('blob-report-*');
    expect(download?.with?.['merge-multiple']).toBe(true);
    expect(jobScripts(merge)).toMatch(/npx playwright merge-reports --reporter html \S+/);
    const upload = steps.find((s) => s.uses?.startsWith('actions/upload-artifact@'));
    expect(upload?.with?.name).toBe('playwright-report-full');
    expect(String(upload?.with?.path)).toMatch(/^reports\/playwright\/html\/?$/);
  });

  it('cancels only an older pull request run; main push, schedule and manual runs are never cancelled', () => {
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
