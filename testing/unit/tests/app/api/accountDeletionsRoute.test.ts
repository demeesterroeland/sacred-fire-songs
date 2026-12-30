import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { run, createAdminClient } = vi.hoisted(() => ({ run: vi.fn(), createAdminClient: vi.fn() }));
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient }));
vi.mock('@/lib/admin/accountDeletion', () => ({ runDueAccountDeletions: run }));

import { POST } from '@/app/api/cron/account-deletions/route';

const SECRET = 's'.repeat(40);
const call = (authorization?: string) =>
  POST(new Request('http://localhost/api/cron/account-deletions', {
    method: 'POST',
    headers: authorization ? { authorization } : {},
  }));

beforeEach(() => {
  vi.stubEnv('CRON_SECRET', SECRET);
  vi.stubEnv('SUPABASE_SECRET_KEY', 'key');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  createAdminClient.mockReturnValue({ storage: {} });
  run.mockResolvedValue({ deleted: 1, failed: 0 });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  run.mockReset();
});

describe('POST /api/cron/account-deletions', () => {
  it('runs the due deletions and answers with the numbers only', async () => {
    const response = await call(`Bearer ${SECRET}`);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    await expect(response.json()).resolves.toEqual({ deleted: 1, failed: 0 });
  });

  it.each([undefined, 'Bearer wrong', SECRET])('refuses %s', async (header) => {
    expect((await call(header)).status).toBe(401);
    expect(run).not.toHaveBeenCalled();
  });

  it('is off without the secret', async () => {
    vi.stubEnv('CRON_SECRET', '');
    expect((await call('Bearer ')).status).toBe(503);
    expect(run).not.toHaveBeenCalled();
  });

  it('answers 500 when an account failed, so the scheduler notices', async () => {
    run.mockResolvedValue({ deleted: 2, failed: 1 });
    const response = await call(`Bearer ${SECRET}`);
    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ deleted: 2, failed: 1 });
  });

  it('answers 500 without details when the run itself fails', async () => {
    run.mockRejectedValue(new Error('private detail'));
    const response = await call(`Bearer ${SECRET}`);
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain('private detail');
  });
});
