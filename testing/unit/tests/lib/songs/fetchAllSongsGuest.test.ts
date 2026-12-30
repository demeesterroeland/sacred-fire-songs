// #962: in the browser a guest reads the song list from the cached route; a signed-in person reads it from the
// database (their own and private songs are not in the guest list).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ getSession: vi.fn(), fetchAllSongRows: vi.fn(), from: vi.fn() }));
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ auth: { getSession: h.getSession }, from: h.from }) }));
vi.mock('@/lib/songs/queries', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/songs/queries')>()),
  fetchAllSongRows: h.fetchAllSongRows,
}));

import { fetchAllSongs } from '@/lib/songUtils';

const fetchMock = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('fetch', fetchMock);
  fetchMock.mockResolvedValue({ ok: true, json: async () => [{ id: 'pub', title: 'Public' }] });
  h.fetchAllSongRows.mockResolvedValue({
    data: [{ id: 'mine', title: 'Mine', original_author: null, is_public: false, created_at: 'x', song_versions: [], song_category_map: [] }],
    error: null,
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('fetchAllSongs', () => {
  it('reads a guest\'s list from the cached route, not from the database', async () => {
    h.getSession.mockResolvedValue({ data: { session: null } });
    expect(await fetchAllSongs()).toEqual([{ id: 'pub', title: 'Public' }]);
    expect(fetchMock).toHaveBeenCalledWith('/api/songs/public');
    expect(h.fetchAllSongRows).not.toHaveBeenCalled();
  });

  it('reads a signed-in person\'s list from the database', async () => {
    h.getSession.mockResolvedValue({ data: { session: { user: { id: 'u1' } } } });
    const songs = await fetchAllSongs();
    expect(songs.map((s) => s.id)).toEqual(['mine']);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fails (so react-query keeps the server-rendered list) when the route answers an error', async () => {
    h.getSession.mockResolvedValue({ data: { session: null } });
    fetchMock.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
    await expect(fetchAllSongs()).rejects.toThrow();
  });
});
