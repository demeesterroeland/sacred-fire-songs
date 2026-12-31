/**
 * The data of the offline views (Story 4.3.6, #362): the pages ask what they always ask, and the library on this
 * device answers. The store is the real one on fake-indexeddb.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryObserver, type QueryClient } from '@tanstack/react-query';
import { openLibrary } from '@/lib/offline/libraryStore';
import { createLocalQueryClient, LOCAL_KEYS } from '@/lib/offline/localQueries';
import { PLAYLIST_KEYS, SONG_KEYS } from '@/lib/songs/queryKeys';
import { notificationsKey } from '@/lib/notifications/queries';
import { installFreshIndexedDb } from '../../../../bdd/support/offlineLibraryHarness';
import { FULL_BATCH, USER_A, USER_B } from '../../../../support/offlineLibraryFixture';

const server = vi.fn(async () => {
  throw new Error('asked the server');
});

async function client(role = 'musician'): Promise<QueryClient> {
  const library = await openLibrary(USER_A);
  await library.writeBatch({
    ...FULL_BATCH,
    playlists: [
      ...FULL_BATCH.playlists!,
      {
        id: 'pl-ben', title: 'Songs of Ben', description: null, is_public: true, owner_id: USER_B, created_at: '2026-11-01T10:00:00Z',
        items: [{ id: 'item-b', song_version_id: 'river-original', composition_id: 'song-river', order_index: 0, transposition_override: null }],
      },
    ],
    syncedAt: '2026-12-30T12:00:00Z',
  });
  return createLocalQueryClient(library, { id: USER_A, role });
}

/** What a component with this query gets, with the options the online pages use. */
async function ask(queries: QueryClient, queryKey: readonly unknown[], options = {}) {
  const observer = new QueryObserver(queries, { queryKey, queryFn: server, refetchInterval: 5, retry: 3, ...options });
  const stop = observer.subscribe(() => undefined);
  await vi.waitFor(() => expect(observer.getCurrentResult().fetchStatus).toBe('idle'));
  const { data, isLoading, error } = observer.getCurrentResult();
  stop();
  if (error) throw error;
  return { data: data as never, isLoading };
}

beforeEach(() => {
  installFreshIndexedDb();
  server.mockClear();
});

describe('the queries of the pages', () => {
  it('get the songs and one song', async () => {
    const queries = await client();
    const { data: songs } = await ask(queries, SONG_KEYS.list(), { placeholderData: [] });
    expect((songs as { title: string }[]).map((song) => song.title)).toEqual(['Draft Song', 'River Song']);
    const { data: song } = await ask(queries, SONG_KEYS.detail('song-river'));
    expect((song as { song_versions: { id: string }[] }).song_versions.map((version) => version.id)).toEqual(['river-original', 'river-variant']);
    expect((await ask(queries, SONG_KEYS.detail('song-gone'))).data).toBeNull();
  });

  it('get the categories as a tree with the number of songs', async () => {
    const { data } = await ask(await client(), SONG_KEYS.taxonomy(), { initialData: [] });
    expect(data).toMatchObject([{ name: 'Languages', slug: 'languages', song_count: 0, children: [{ name: 'Spanish', song_count: 1, children: [] }] }]);
  });

  it('get the favourites of this user', async () => {
    expect((await ask(await client(), SONG_KEYS.favorites(USER_A))).data).toEqual(new Set(['song-river']));
  });

  it('get the counts of the search filters', async () => {
    const queries = await client();
    expect((await ask(queries, SONG_KEYS.globalFilterCounts(USER_A))).data).toEqual({ chordsCount: 1, melodyCount: 0, mineCount: 2, favoritesCount: 1 });
    expect((await ask(queries, SONG_KEYS.globalBrowseCounts(USER_A))).data).toEqual([
      { kind: 'songbook', value: 'book-a', label: 'Songbook A', song_count: 1 },
      { kind: 'songbook', value: 'book-b', label: 'Songbook B', song_count: 1 },
      { kind: 'language', value: 'spanish', label: 'Spanish', song_count: 1 },
    ]);
  });

  it('get the playlists for "Add to playlist": the own ones, for a curator also those of others', async () => {
    const titles = ({ data }: { data: never }) => (data as { title: string }[]).map((playlist) => playlist.title);
    expect(titles(await ask(await client(), PLAYLIST_KEYS.list(USER_A)))).toEqual(['Full Moon', 'Old Evening']);
    installFreshIndexedDb();
    const curator = await client('gatekeeper');
    expect(titles(await ask(curator, PLAYLIST_KEYS.list(USER_A)))).toEqual(['Full Moon', 'Songs of Ben', 'Old Evening']);
    expect((await ask(curator, PLAYLIST_KEYS.containingComposition('song-river'))).data).toEqual(new Set(['pl-moon', 'pl-ben']));
  });

  it('get nothing when the library does not have it, and never ask the server', async () => {
    const queries = await client();
    for (const key of [notificationsKey(USER_A), ['song-recordings', 'river-original'], ['anything', 'new'], SONG_KEYS.redirect('song-river'), SONG_KEYS.edit('song-river')]) {
      expect(await ask(queries, key, { enabled: true })).toEqual({ data: undefined, isLoading: false });
    }
    await ask(queries, SONG_KEYS.list());
    expect(server).not.toHaveBeenCalled();
  });

  it('stay off when the page has them off', async () => {
    expect((await ask(await client(), SONG_KEYS.taxonomy(), { enabled: false })).data).toBeUndefined();
  });
});

describe('the queries of the offline views only', () => {
  it('get the recently viewed songs, newest first', async () => {
    const { data } = await ask(await client(), LOCAL_KEYS.recentlyViewed());
    expect((data as { title: string }[]).map((song) => song.title)).toEqual(['Draft Song', 'River Song']);
  });

  it('get the playlists with their songs counted and named', async () => {
    const { data } = await ask(await client(), LOCAL_KEYS.playlists());
    expect(data).toMatchObject([
      { title: 'Full Moon', counts: { total: 2, public: 1, draft: 1 }, songTitles: ['River Song', 'Draft Song'] },
      { title: 'Songs of Ben', counts: { total: 1, public: 1, draft: 0 }, songTitles: ['River Song'] },
      { title: 'Old Evening', counts: { total: 0, public: 0, draft: 0 }, songTitles: [] },
    ]);
  });

  it('count a song that is not on this device as private, like online, so the numbers add up', async () => {
    const queries = await client();
    const library = await openLibrary(USER_A);
    const item = { id: 'item-gone', song_version_id: 'gone-original', composition_id: 'song-gone', order_index: 0, transposition_override: null };
    await library.writeBatch({
      playlists: [{ id: 'pl-gone', title: 'Partly here', description: null, is_public: true, owner_id: USER_A, created_at: '2026-11-02T10:00:00Z', items: [item] }],
    });
    library.close();
    const { data } = await ask(queries, LOCAL_KEYS.playlists());
    expect((data as { title: string; counts: object }[]).find(({ title }) => title === 'Partly here')?.counts).toEqual({ total: 1, public: 0, draft: 1 });
  });

  it('get one playlist with its songs', async () => {
    const queries = await client();
    const { data } = await ask(queries, LOCAL_KEYS.playlist('pl-moon'));
    expect((data as { items: { song: { title: string } }[] }).items.map((item) => item.song.title)).toEqual(['River Song', 'Draft Song']);
    expect((await ask(queries, LOCAL_KEYS.playlist('pl-gone'))).data).toBeNull();
  });
});
