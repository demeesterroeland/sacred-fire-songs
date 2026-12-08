import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import globalSetup from '../../../e2e/global-setup';
import globalTeardown from '../../../e2e/global-teardown';

// #877: Playwright runs a `globalTeardown` from its config also after a setup that failed, so the clean-up would still
// delete rows in the database that the setup refused. A function that the setup returns only runs after a good setup.
// Both are mocked: nothing here reaches a database.
vi.mock('child_process', () => {
  const run = vi.fn();
  return { execSync: run, default: { execSync: run } };
});
vi.mock('../../../e2e/global-teardown', () => ({ default: vi.fn() }));

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.stubEnv('E2E_REUSE_DB', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.mocked(execSync).mockReset();
});

describe('the clean-up after a browser run follows the setup (#877)', () => {
  it('is handed over by a setup that worked', async () => {
    expect(await globalSetup()).toBe(globalTeardown);
    expect(execSync).toHaveBeenCalledOnce();
  });

  it('is handed over when the run reuses the database', async () => {
    vi.stubEnv('E2E_REUSE_DB', '1');
    expect(await globalSetup()).toBe(globalTeardown);
    expect(execSync).not.toHaveBeenCalled();
  });

  it('is not handed over by a setup that refused the database', async () => {
    vi.mocked(execSync).mockImplementation(() => {
      throw new Error('refused');
    });
    await expect(globalSetup()).rejects.toThrow('refused');
  });

  it('is not in the Playwright config, where it would run after a refusal too', () => {
    expect(readFileSync('playwright.config.ts', 'utf8')).not.toMatch(/^\s*globalTeardown:/m);
  });
});
