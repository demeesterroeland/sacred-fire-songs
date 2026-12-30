// #962: a guest gets the cached public list, a signed-in person always the live list with their own songs.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  getUser: vi.fn(),
  getGuestSongs: vi.fn(),
  getPublicSongCounts: vi.fn(),
  fetchAllSongRows: vi.fn(),
  fetchFavoriteSongIds: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({ createClient: async () => ({ auth: { getUser: h.getUser } }) }));
vi.mock('@/lib/songs/guestSongs', () => ({ getGuestSongs: h.getGuestSongs, getPublicSongCounts: h.getPublicSongCounts }));
vi.mock('@/lib/playlists/favorites', () => ({
  fetchFavoriteSongIds: h.fetchFavoriteSongIds,
  fetchFavoritesPlaylistId: vi.fn(),
}));
vi.mock('@/lib/songs/queries', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/songs/queries')>()),
  fetchAllSongRows: h.fetchAllSongRows,
}));

import { fetchSongsServer, getPublicSongCount } from '@/lib/songs/serverQueries';

const publicSong = { id: 'pub', title: 'Public' };
const row = (id: string, isPublic: boolean) => ({
  id,
  title: id,
  original_author: null,
  is_public: isPublic,
  created_at: '2026-01-01T00:00:00+00:00',
  song_versions: [],
  song_category_map: [],
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  h.getGuestSongs.mockResolvedValue([publicSong]);
  h.fetchAllSongRows.mockResolvedValue({ data: [row('mine', false), row('pub', true)], error: null });
  h.fetchFavoriteSongIds.mockResolvedValue(new Set(['pub']));
});

describe('fetchSongsServer', () => {
  it('serves a guest from the cache and does not read the database', async () => {
    h.getUser.mockResolvedValue({ data: { user: null } });
    expect(await fetchSongsServer()).toEqual([publicSong]);
    expect(h.getGuestSongs).toHaveBeenCalledTimes(1);
    expect(h.fetchAllSongRows).not.toHaveBeenCalled();
  });

  it('reads live for a signed-in person: own private song and favourites, nothing from the guest cache', async () => {
    h.getUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
    const songs = await fetchSongsServer();
    expect(h.getGuestSongs).not.toHaveBeenCalled();
    expect(songs.map((s) => s.id)).toEqual(['mine', 'pub']);
    expect(songs.find((s) => s.id === 'pub')?.isFavorite).toBe(true);
  });

  it('shows an empty list, not an error page, when the cache cannot be filled', async () => {
    h.getUser.mockResolvedValue({ data: { user: null } });
    h.getGuestSongs.mockRejectedValue(new Error('db down'));
    expect(await fetchSongsServer()).toEqual([]);
  });
});

describe('getPublicSongCount', () => {
  it('is the cached public total, the same query-free number for everyone', async () => {
    h.getPublicSongCounts.mockResolvedValue({ total: 1007, chords: 3, melody: 4 });
    expect(await getPublicSongCount()).toBe(1007);
  });

  it('is null when the count cannot be read', async () => {
    h.getPublicSongCounts.mockRejectedValue(new Error('db down'));
    expect(await getPublicSongCount()).toBeNull();
  });
});
