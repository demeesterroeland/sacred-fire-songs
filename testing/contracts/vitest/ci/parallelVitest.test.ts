import { afterEach, describe, expect, it, vi } from 'vitest';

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
