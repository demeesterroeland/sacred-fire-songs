import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadWorkflow, readRepoJson, type WorkflowJob } from '../../../support/workflowContract';

// Chore 12.1.4 (#935): the contract tests run in a CI job of their own, beside the
// unit tests with coverage. They import nothing from lib/ or app/actions/, so
// leaving them out of the coverage run does not change the measured percentages.

type Config = { test?: { projects?: { test: { name: string } }[] } };

async function projectNames(skipContracts: string | undefined) {
  vi.stubEnv('VITEST_SKIP_CONTRACTS', skipContracts);
  vi.resetModules();
  const { default: config } = (await import('../../../../vitest.config')) as { default: Config };
  return config.test?.projects?.map((project) => project.test.name);
}

describe('#935: Vitest projects of a run', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('runs unit and contracts by default, so npm test stays complete', async () => {
    expect(await projectNames(undefined)).toEqual(['unit', 'contracts']);
  });

  it('leaves only contracts out when VITEST_SKIP_CONTRACTS is 1, so a new project is never dropped', async () => {
    expect(await projectNames('1')).toEqual(['unit']);
  });
});

describe('#935: Vitest jobs in ci.yml', () => {
  const { jobs } = loadWorkflow('ci.yml');
  const testSteps = (job: WorkflowJob | undefined) =>
    (job?.steps ?? []).filter((step) => /\bnpm (run )?test\b|\bnpm run test:|\bvitest\b/.test(step.run ?? ''));

  it('runs the contract tests in a job of their own that waits for no other job', () => {
    expect(testSteps(jobs.contracts).map((step) => step.run)).toEqual(['npm test -- --project contracts']);
    expect(jobs.contracts?.needs).toBeUndefined();
    expect(jobs.contracts?.if).toBeUndefined();
  });

  it('leaves the contract tests out of the coverage run of the unit job', () => {
    expect(testSteps(jobs.unit).map((step) => step.env)).toEqual([{ VITEST_SKIP_CONTRACTS: '1' }]);
  });

  it('keeps the contract test report under its own artifact name', () => {
    const upload = jobs.contracts?.steps?.find((step) => step.with?.path === 'reports/vitest/');

    expect(upload?.uses).toMatch(/^actions\/upload-artifact@[0-9a-f]{40}$/);
    expect(upload?.if).toBe('always()');
    expect(upload?.with?.name).toBe('vitest-contracts-reports');
  });

  it.each(['develop', 'main'])('requires the contracts check on %s, from GitHub Actions', (branch) => {
    const ruleset = readRepoJson<{
      rules: { type: string; parameters?: { required_status_checks?: unknown[] } }[];
    }>(`.github/rulesets/${branch}.json`);
    const checks = ruleset.rules.find((rule) => rule.type === 'required_status_checks')?.parameters
      ?.required_status_checks;

    expect(checks).toContainEqual({ context: 'contracts', integration_id: 15368 });
  });
});
