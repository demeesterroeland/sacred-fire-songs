import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { rpc, remove, createAdminClient } = vi.hoisted(() => ({ rpc: vi.fn(), remove: vi.fn(), createAdminClient: vi.fn() }));
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient }));

import { POST } from '@/app/api/cron/recording-cleanup/route';

const SECRET = 's'.repeat(40);
const call = (authorization?: string) =>
  POST(new Request('http://localhost/api/cron/recording-cleanup', {
    method: 'POST',
    headers: authorization ? { authorization } : {},
  }));

beforeEach(() => {
  vi.stubEnv('CRON_SECRET', SECRET);
  vi.stubEnv('SUPABASE_SECRET_KEY', 'key');
  vi.stubEnv('RECORDING_CLEANUP_MAX', '');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  createAdminClient.mockReturnValue({ rpc, storage: { from: () => ({ remove }) } });
  rpc.mockResolvedValue({
    data: { files: ['a/private-name.webm', 'b/2.webm'], file_count: 2, bytes: 2000, recordings_without_file: 1 },
    error: null,
  });
  remove.mockImplementation(async (paths: string[]) => ({ data: paths.map((name) => ({ name })), error: null }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  rpc.mockReset();
  remove.mockReset();
});

describe('POST /api/cron/recording-cleanup', () => {
  it('reports the numbers only and removes nothing by default', async () => {
    const response = await call(`Bearer ${SECRET}`);
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    await expect(response.json()).resolves.toEqual({
      leftoverFiles: 2, leftoverBytes: 2000, recordingsWithoutFile: 1, removed: 0, overLimit: false,
    });
    expect(remove).not.toHaveBeenCalled();
  });

  it('removes the files when the operator set a limit', async () => {
    vi.stubEnv('RECORDING_CLEANUP_MAX', '10');
    const response = await call(`Bearer ${SECRET}`);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ removed: 2 });
  });

  it('answers 500 when there are more files than the limit, so the scheduler notices', async () => {
    vi.stubEnv('RECORDING_CLEANUP_MAX', '1');
    const response = await call(`Bearer ${SECRET}`);
    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toMatchObject({ leftoverFiles: 2, removed: 0, overLimit: true });
    expect(remove).not.toHaveBeenCalled();
  });

  it('answers 500 when a file could not be removed', async () => {
    vi.stubEnv('RECORDING_CLEANUP_MAX', '10');
    remove.mockResolvedValue({ data: [], error: null });
    expect((await call(`Bearer ${SECRET}`)).status).toBe(500);
  });

  it.each([undefined, 'Bearer wrong', SECRET])('refuses %s', async (header) => {
    expect((await call(header)).status).toBe(401);
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each(['CRON_SECRET', 'SUPABASE_SECRET_KEY'])('is off without %s', async (name) => {
    vi.stubEnv(name, '');
    expect((await call(`Bearer ${SECRET}`)).status).toBe(503);
    expect(rpc).not.toHaveBeenCalled();
  });

  it('answers 500 without details when the run fails', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'private detail' } });
    const response = await call(`Bearer ${SECRET}`);
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain('private detail');
  });
});
