import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { loadWorkflow, readRepoJson, type WorkflowJob } from '../../../support/workflowContract';

// Chore 12.1.4 (#935): the contract tests run in the `pipeline` job, beside the
// unit tests with coverage, and add no check of their own. Today they import
// nothing from lib/ or app/actions/, so leaving them out of the coverage run does
// not change the measured percentages.

type Config = { test?: { projects?: { test: { name: string } }[] } };

async function projectNames(skipContracts: string | undefined) {
  vi.stubEnv('VITEST_SKIP_CONTRACTS', skipContracts);
  vi.resetModules();
  const { default: config } = (await import('../../../../vitest.config')) as { default: Config };
  return config.test?.projects?.map((project) => project.test.name);
}

describe('#935: Vitest projects of a run', () => {
  let warn: MockInstance<typeof console.warn>;
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    warn.mockRestore();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('runs unit and contracts by default, so npm test stays complete', async () => {
    expect(await projectNames(undefined)).toEqual(['unit', 'contracts']);
  });

  it('leaves only contracts out when VITEST_SKIP_CONTRACTS is 1, so a new project is never dropped', async () => {
    expect(await projectNames('1')).toEqual(['unit']);
  });

  it('warns in one line that the contract tests are skipped, so a left-over variable is seen', async () => {
    await projectNames('1');

    expect(warn.mock.calls).toEqual([[expect.stringMatching(/^[^\n]*contract tests are skipped[^\n]*$/)]]);
  });

  it('warns about nothing on a complete run', async () => {
    await projectNames(undefined);

    expect(warn.mock.calls).toEqual([]);
  });
});

describe('#935: Vitest steps in ci.yml', () => {
  const { env, jobs } = loadWorkflow('ci.yml');
  const CONTRACTS_RUN = 'npm test -- --project contracts';
  const testSteps = (job: WorkflowJob | undefined) =>
    (job?.steps ?? []).filter((step) => /\bnpm (run )?test\b|\bnpm run test:|\bvitest\b/.test(step.run ?? ''));
  const contractSteps = (jobs.pipeline?.steps ?? []).filter((step) => step.run === CONTRACTS_RUN);

  it('adds no job, so no new required check, for the contract tests', () => {
    expect(Object.keys(jobs)).not.toContain('contracts');
  });

  it('runs the contract tests in the pipeline job, without a condition', () => {
    expect(contractSteps).toHaveLength(1);
    expect(contractSteps[0].if).toBeUndefined();
    expect(jobs.pipeline?.if).toBeUndefined();
    expect(jobs.pipeline?.needs).toBeUndefined();
  });

  it('never leaves the contract tests out where they run', () => {
    expect(env, 'the workflow-level env is read').toHaveProperty('NEXT_TELEMETRY_DISABLED');
    expect(env).not.toHaveProperty('VITEST_SKIP_CONTRACTS');
    // The job env, every step env and every command of the pipeline job.
    expect(JSON.stringify(jobs.pipeline)).not.toContain('VITEST_SKIP_CONTRACTS');
  });

  it('leaves the contract tests out of the coverage run of the unit job', () => {
    expect(testSteps(jobs.unit).map(({ run, env }) => ({ run, env }))).toEqual([
      { run: 'npm run test:coverage', env: { VITEST_SKIP_CONTRACTS: '1' } },
    ]);
  });

  it('keeps the contract test report under its own artifact name, also after a failure', () => {
    const upload = jobs.pipeline?.steps?.find((step) => step.with?.path === 'reports/vitest/');

    expect(upload?.with?.name).toBe('vitest-contracts-reports');
    expect(upload?.uses).toMatch(/^actions\/upload-artifact@[0-9a-f]{40}$/);
    expect(upload?.if).toBe('always()');
  });

  it.each(['develop', 'main'])('requires no contracts check on %s', (branch) => {
    const ruleset = readRepoJson<{
      rules: { type: string; parameters?: { required_status_checks?: { context: string }[] } }[];
    }>(`.github/rulesets/${branch}.json`);
    const contexts = ruleset.rules
      .find((rule) => rule.type === 'required_status_checks')
      ?.parameters?.required_status_checks?.map((check) => check.context);

    expect(contexts).toContain('pipeline');
    expect(contexts).not.toContain('contracts');
  });
});
