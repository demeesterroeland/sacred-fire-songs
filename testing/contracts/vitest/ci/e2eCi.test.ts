import { describe, expect, it } from 'vitest';
import {
  actionRefs,
  hasTrigger,
  isPinnedToSha,
  loadWorkflow,
  runScripts,
} from '../../../support/workflowContract';

describe('PR E2E local Supabase contract', () => {
  const wf = loadWorkflow('e2e.yml');
  const prJob = wf.jobs['e2e'];
  const hostedJob = wf.jobs['e2e-hosted'];
  const scripts = runScripts(wf).join('\n');

  it('runs PR smoke tests against a local Supabase stack', () => {
    expect(prJob, 'e2e job').toHaveProperty('steps');
    expect(hasTrigger(wf, 'pull_request')).toBe(true);
    expect(actionRefs(wf)).toContain('supabase/setup-cli@1dedf2c611547ede7232d26866dd3c56ab903bbb');
    expect(scripts).toContain('supabase start -x studio,imgproxy,edge-runtime,logflare,vector,supavisor');
    expect(scripts).toContain('supabase db reset');
    expect(scripts).toContain('supabase status -o env');
    expect(scripts).toContain('NEXT_PUBLIC_SUPABASE_URL');
    expect(scripts).toContain('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
    expect(scripts).toContain('npx playwright test --grep @smoke');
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

  it('preserves hosted staging for schedule and manual full runs', () => {
    expect(hasTrigger(wf, 'schedule')).toBe(true);
    expect(hasTrigger(wf, 'workflow_dispatch')).toBe(true);
    expect(hostedJob, 'e2e-hosted job').toHaveProperty('steps');
    expect(hostedJob?.steps?.map((step) => step.run ?? '').join('\n')).toContain('npx playwright test');
  });

  it('pins every third-party action to a full commit SHA', () => {
    expect(actionRefs(wf).length).toBeGreaterThan(0);
    expect(actionRefs(wf).every(isPinnedToSha)).toBe(true);
  });

  it('keeps workflow permissions minimal', () => {
    expect(wf.permissions).toEqual({ contents: 'read' });
  });
});
