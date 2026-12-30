// Story 4.6.11 (#849): links for others are short-lived, a refresh asks for the links in one
// go, and a failed refresh is an error, never an empty list.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getUserRecordings } from '@/lib/actions/rehearsal';

const getUser = vi.fn();
const createSignedUrls = vi.fn();
let rowsResult: { data: unknown[] | null; error: unknown };

vi.mock('@/lib/actions/notifications', () => ({ sendRecordingShareEmail: vi.fn() }));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: { getUser },
    rpc: async () => ({ data: [], error: null }),
    from: (table: string) => ({
      select: () => {
        const chain: Record<string, unknown> = {};
        chain.eq = () => chain;
        chain.in = () => chain;
        chain.order = () => chain;
        chain.then = (resolve: (v: unknown) => unknown) =>
          resolve(table === 'user_recordings' ? rowsResult : { data: [], error: null });
        return chain;
      },
    }),
    storage: { from: () => ({ createSignedUrls }) },
  }),
}));

const row = (id: string, userId: string) => ({ id, user_id: userId, song_version_id: 'v1', recording_name: id, storage_path: `${userId}/${id}`, is_public: true, created_at: '2026-12-07T10:00:00Z' });
const signAll = async (paths: string[]) => ({ data: paths.map((path) => ({ path, signedUrl: `https://audio.test/${path}`, error: null })), error: null });

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ now: 1_000_000 });
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  getUser.mockResolvedValue({ data: { user: { id: 'me' } }, error: null });
  createSignedUrls.mockImplementation(signAll);
  rowsResult = { data: [row('a', 'me'), row('b', 'me'), row('c', 'other'), row('d', 'other')], error: null };
});

describe('getUserRecordings links', () => {
  it('signs in two requests: own takes for an hour, others for five minutes', async () => {
    const takes = await getUserRecordings('v1');
    expect(createSignedUrls.mock.calls).toEqual([
      [['me/a', 'me/b'], 3600],
      [['other/c', 'other/d'], 300],
    ]);
    expect(takes.map((t) => t.audioUrl)).toEqual(['me/a', 'me/b', 'other/c', 'other/d'].map((p) => `https://audio.test/${p}`));
    expect(takes[0].audioUrlExpiresAt).toBe(1_000_000 + 3_600_000);
    expect(takes[2].audioUrlExpiresAt).toBe(1_000_000 + 300_000);
  });

  it('leaves a take whose file cannot be signed without a link', async () => {
    createSignedUrls.mockImplementation(async (paths: string[]) => ({
      data: paths.map((path) => ({ path, signedUrl: path.endsWith('b') ? null : 'x', error: path.endsWith('b') ? 'not there' : null })),
      error: null,
    }));
    const takes = await getUserRecordings('v1');
    expect(takes.map((t) => !!t.audioUrl)).toEqual([true, false, true, true]);
  });

  it.each([
    ['the list cannot be read', () => { rowsResult = { data: null, error: { message: 'Failed to fetch' } }; }],
    ['the links cannot be asked', () => { createSignedUrls.mockResolvedValue({ data: null, error: { name: 'StorageUnknownError' } }); }],
    ['the session cannot be checked', () => { getUser.mockResolvedValue({ data: { user: null }, error: { name: 'AuthRetryableFetchError' } }); }],
  ])('fails when %s, so the list on screen stays', async (_label, breakIt) => {
    breakIt();
    await expect(getUserRecordings('v1')).rejects.toThrow('Could not load the recordings');
  });

  it.each([
    ['the auth server limits requests', { name: 'AuthApiError', status: 429 }],
    ['the auth server fails', { name: 'AuthApiError', status: 500 }],
  ])('fails when %s, so my own takes are not shown as a guest\u2019s', async (_label, error) => {
    getUser.mockResolvedValue({ data: { user: null }, error });
    await expect(getUserRecordings('v1')).rejects.toThrow('Could not load the recordings');
  });

  it('treats a rejected session as a guest, so public takes stay visible', async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { name: 'AuthApiError', status: 403 } });
    rowsResult = { data: [row('c', 'other')], error: null };
    await expect(getUserRecordings('v1')).resolves.toHaveLength(1);
  });

  it('treats a visitor without a session as a guest', async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { name: 'AuthSessionMissingError' } });
    rowsResult = { data: [row('c', 'other')], error: null };
    await expect(getUserRecordings('v1')).resolves.toHaveLength(1);
  });
});
