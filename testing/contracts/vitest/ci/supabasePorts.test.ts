import { describe, expect, it } from 'vitest';
import { listWorkflows, loadWorkflow, type WorkflowStep } from '../../../support/workflowContract';

// The ports of supabase/config.toml lie in the range Linux uses for outgoing connections, so on a runner any
// outgoing connection can hold one of them and make `supabase start` fail at random (#869).
const jobs = listWorkflows().flatMap((file) =>
  Object.entries(loadWorkflow(file).jobs).map(([name, job]) => ({ id: `${file} › ${name}`, steps: job.steps ?? [] })),
);
const startIndex = (steps: WorkflowStep[]) => steps.findIndex((s) => /^\s*supabase start\b/m.test(s.run ?? ''));
const supabaseJobs = jobs.filter((job) => startIndex(job.steps) >= 0);

describe('Supabase ports in CI', () => {
  it('finds the jobs that start a local Supabase stack', () => {
    expect(supabaseJobs.map((job) => job.id)).toEqual(expect.arrayContaining(['ci.yml › db', 'e2e.yml › e2e-smoke', 'e2e.yml › e2e-full']));
  });

  it.each(supabaseJobs)('$id reserves the ports before it starts the stack', ({ steps }) => {
    const before = steps.slice(0, startIndex(steps)).map((s) => s.run ?? '').join('\n');
    expect(before).toMatch(/sysctl -w "?net\.ipv4\.ip_local_reserved_ports=\S*54320-54329/);
  });

  it.each(supabaseJobs)('$id lists the connections on the ports when the stack does not start', ({ steps }) => {
    const start = startIndex(steps);
    const trace = steps[start + 1];
    expect(steps[start].id).toBe('supabase');
    // #934: a gated job adds its classifier guard.
    expect(trace?.if).toMatch(/^failure\(\) && steps\.supabase\.outcome == 'failure'( && steps\.scope\.outputs\.heavy != 'false')?$/);
    expect(trace?.run).toMatch(/ss -tanp .*5432/);
  });
});
