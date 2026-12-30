// Story 8.1.5 (#711), review of #914: a tool's database query never holds a request open for good.
import type { SupabaseClient } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultMcpAuthDeps } from '@/lib/mcp/auth';
import { fetchWithDatabaseTimeout } from '@/lib/mcp/databaseTimeout';

/** A database that never answers: the request only ends when it is aborted. */
const hungFetch = vi.fn(
  (_url: unknown, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal!.reason));
    })
);

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://127.0.0.1:9');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'publishable-key');
  vi.stubGlobal('fetch', hungFetch);
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  hungFetch.mockClear();
});

describe.each([
  ['a caller without a token', () => defaultMcpAuthDeps().createAnonymousClient()],
  ['a token caller', () => defaultMcpAuthDeps().createTokenClient('header.payload.signature')],
] as [string, () => SupabaseClient][])('the database client of %s', (_name, createClient) => {
  it('gives up on a query after 10 seconds, without trying again', async () => {
    let error: unknown;
    void createClient()
      .from('compositions')
      .select('id')
      .then((result) => (error = result.error));

    await vi.advanceTimersByTimeAsync(9_999);
    expect(error).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(error).toMatchObject({ message: expect.stringContaining('AbortError') });
    // PostgREST retries a failed read with pauses; an aborted one it must leave alone.
    await vi.advanceTimersByTimeAsync(60_000);
    expect(hungFetch).toHaveBeenCalledTimes(1);
  });
});

describe('an answer within the time limit', () => {
  it.each([
    [200, '[{"id":1}]'],
    [201, ''],
    [204, null],
    [205, null],
  ])('comes through unchanged (status %i)', async (status, body) => {
    vi.stubGlobal('fetch', async () => new Response(body, { status, headers: { 'content-range': '0-0/1' } }));
    const response = await fetchWithDatabaseTimeout('http://127.0.0.1:9/rest/v1/compositions');
    expect(response.status).toBe(status);
    expect(response.headers.get('content-range')).toBe('0-0/1');
    expect(await response.text()).toBe(body ?? '');
    expect(vi.getTimerCount()).toBe(0);
  });
});
