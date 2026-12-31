/**
 * The offline library store (Story 4.3.3, #359): IndexedDB on the device, tied to one user. fake-indexeddb runs it in
 * Node; every test starts from an empty browser. Behaviour: testing/bdd/features/offline/offline-library.feature.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { hasLibrary, LIBRARY_DB_NAME, LIBRARY_SCHEMA_VERSION, openLibrary, openStoredLibrary, wipeLibrary } from '@/lib/offline/libraryStore';
import { mapCompositionToSong } from '@/lib/songs/queries';
import { countRows, createOldLibrary, installFreshIndexedDb } from '../../../../bdd/support/offlineLibraryHarness';
import { DRAFT_SONG, FULL_BATCH, RIVER_SONG, USER_A, USER_B } from '../../../../support/offlineLibraryFixture';

beforeEach(() => {
  installFreshIndexedDb();
});

/** A device on which user A has synced everything. */
async function storedForA() {
  const library = await openLibrary(USER_A);
  await library.writeBatch({ ...FULL_BATCH, syncedAt: '2026-12-30T12:00:00Z' });
  return library;
}

const storedRows = () => countRows(LIBRARY_DB_NAME);

const EMPTY_STORES = {
  meta: 0, songs: 0, songbooks: 0, categories: 0, playlists: 0, playlistItems: 0, favorites: 0, recentlyViewed: 0,
};

describe('one user per device', () => {
  it('keeps the copy when the same user opens it again', async () => {
    (await storedForA()).close();
    const again = await openLibrary(USER_A);
    expect((await again.getMeta())?.syncedAt).toBe('2026-12-30T12:00:00Z');
    expect(await again.getFavoriteIds()).toEqual(['song-river']);
  });

  it('wipes the copy before another user can read or write', async () => {
    (await storedForA()).close();
    const b = await openLibrary(USER_B);
    expect(await b.getMeta()).toMatchObject({ ownerUserId: USER_B, syncedAt: null, songCount: 0 });
    expect(await storedRows()).toEqual({ ...EMPTY_STORES, meta: 1 });
  });

  it('refuses a late write and read of the previous user', async () => {
    const a = await storedForA();
    const b = await openLibrary(USER_B);
    await expect(a.writeBatch({ favoriteIds: ['song-river'] })).rejects.toThrow('another user');
    await expect(a.getFavoriteIds()).rejects.toThrow('another user');
    expect(await b.getFavoriteIds()).toEqual([]);
  });
});

describe('reading', () => {
  it('lists songs as cards, newest first, with the favourites marked', async () => {
    const songs = await (await storedForA()).getSongs();
    expect(songs).toEqual([
      mapCompositionToSong(DRAFT_SONG, new Set(['song-river'])),
      mapCompositionToSong(RIVER_SONG, new Set(['song-river'])),
    ]);
    expect(songs.map((song) => [song.id, song.isFavorite])).toEqual([['song-draft', false], ['song-river', true]]);
  });

  it('gives a song in the detail shape, versions in the order of the song page', async () => {
    const song = await (await storedForA()).getSong('song-river');
    expect(song).toMatchObject({ title: 'River Song', catalog_slug: 'river-song', song_translations: RIVER_SONG.song_translations });
    expect(song?.song_versions?.map((v) => v.id)).toEqual(['river-original', 'river-variant']);
  });

  it('gives null for a song or playlist that is not stored', async () => {
    const library = await storedForA();
    expect(await library.getSong('unknown')).toBeNull();
    expect(await library.getPlaylist('unknown')).toBeNull();
  });

  it('lists playlists newest first with their number of songs, without the favourites playlist', async () => {
    const playlists = await (await storedForA()).getPlaylists();
    expect(playlists.map((p) => [p.title, p.itemCount])).toEqual([['Full Moon', 2], ['Old Evening', 0]]);
  });

  it('gives the items of a playlist in order, with version, transposition and song', async () => {
    const playlist = await (await storedForA()).getPlaylist('pl-moon');
    expect(playlist).toMatchObject({ title: 'Full Moon', description: 'By the fire' });
    expect(playlist?.items.map((i) => [i.id, i.song_version_id, i.transposition_override, i.song?.title])).toEqual([
      ['item-1', 'river-variant', -2, 'River Song'],
      ['item-2', 'draft-original', null, 'Draft Song'],
    ]);
  });

  it('breaks ties like the online lists: playlists by id, items by the time they were added', async () => {
    const library = await storedForA();
    const moon = FULL_BATCH.playlists!.find((p) => p.id === 'pl-moon')!;
    const item = { ...moon.items[0], order_index: 0 };
    await library.writeBatch({
      playlists: [
        { ...moon, id: 'pl-z', items: [] },
        {
          ...moon,
          id: 'pl-a',
          items: [
            { ...item, id: 'a-later', created_at: '2026-11-02T10:00:00Z' },
            { ...item, id: 'z-first', created_at: '2026-11-01T10:00:00Z' },
          ],
        },
      ],
    });
    expect((await library.getPlaylists()).map((p) => p.id)).toEqual(['pl-a', 'pl-moon', 'pl-z', 'pl-old']);
    expect((await library.getPlaylist('pl-a'))?.items.map((i) => i.id)).toEqual(['z-first', 'a-later']);
  });

  it('drops the items that a playlist no longer has', async () => {
    const library = await storedForA();
    const moon = FULL_BATCH.playlists!.find((p) => p.id === 'pl-moon')!;
    await library.writeBatch({ playlists: [{ ...moon, items: [moon.items[0]] }] });
    expect((await library.getPlaylist('pl-moon'))?.items.map((i) => i.id)).toEqual(['item-2']);
  });

  it('gives the recently viewed ids newest first, and the songbooks and categories', async () => {
    const library = await storedForA();
    expect(await library.getRecentlyViewedIds()).toEqual(['song-draft', 'song-river']);
    expect(await library.getSongbooks()).toEqual(FULL_BATCH.songbooks);
    expect((await library.getCategories()).map((c) => c.slug).sort()).toEqual(['languages', 'spanish']);
  });
});

describe('wiping', () => {
  it('empties every store and the meta record, also while the app has the library open', async () => {
    const library = await storedForA();
    expect(Object.values(await storedRows()).every((count) => count > 0)).toBe(true);
    await wipeLibrary();
    expect(await storedRows()).toEqual(EMPTY_STORES);
    // A sync that is still running cannot put anything back.
    await expect(library.writeBatch({ songs: [RIVER_SONG] })).rejects.toThrow('wiped');
    expect((await storedRows()).songs).toBe(0);
  });

  it('is not undone by an open that was still busy when the wipe came', async () => {
    (await storedForA()).close();
    const opening = openLibrary(USER_A);
    await Promise.all([wipeLibrary(), expect(opening).rejects.toThrow('wiped')]);
    expect(await storedRows()).toEqual(EMPTY_STORES);
  });

  it('creates no database on a device that has none', async () => {
    await wipeLibrary();
    expect(await indexedDB.databases()).toEqual([]);
  });
});

describe('schema versions', () => {
  it('asks for a full sync until one has finished', async () => {
    const library = await openLibrary(USER_A);
    expect(library.needsFullSync).toBe(true);
    await library.writeBatch({ ...FULL_BATCH, syncedAt: '2026-12-30T12:00:00Z' });
    expect((await openLibrary(USER_A)).needsFullSync).toBe(false);
  });

  it.each([
    ['older', LIBRARY_SCHEMA_VERSION - 1],
    ['newer', LIBRARY_SCHEMA_VERSION + 1],
  ])('throws away a copy of a version that is %s and asks for a full sync', async (_age, version) => {
    await createOldLibrary(LIBRARY_DB_NAME, version, USER_A);
    const library = await openLibrary(USER_A);
    expect(library.needsFullSync).toBe(true);
    expect(await library.getMeta()).toMatchObject({ schemaVersion: LIBRARY_SCHEMA_VERSION, syncedAt: null, songCount: 0 });
    expect(await library.getSongs()).toEqual([]);
    library.close();
    expect(Object.keys(await storedRows())).not.toContain('oldStore');
  });
});

describe('the stored copy, without knowing who is signed in', () => {
  it('opens for its owner once a sync has finished', async () => {
    (await storedForA()).close();
    const library = await openStoredLibrary();
    expect((await library?.getMeta())?.ownerUserId).toBe(USER_A);
    expect((await library?.getSongs())?.length).toBe(2);
  });

  it('is null, and creates nothing, on a device without a database', async () => {
    expect(await openStoredLibrary()).toBeNull();
    expect(await indexedDB.databases()).toEqual([]);
  });

  it('is null before the first sync has finished and after a wipe', async () => {
    const library = await openLibrary(USER_A);
    await library.writeBatch({ songs: [RIVER_SONG] });
    expect(await openStoredLibrary()).toBeNull();
    await library.writeBatch({ syncedAt: '2026-12-30T12:00:00Z' });
    await wipeLibrary();
    expect(await openStoredLibrary()).toBeNull();
  });

  it('is null for a copy of another schema version', async () => {
    await createOldLibrary(LIBRARY_DB_NAME, LIBRARY_SCHEMA_VERSION - 1, USER_A);
    expect(await openStoredLibrary()).toBeNull();
  });
});

describe('meta record and size', () => {
  it('keeps the name, role, number of songs and approximate size of the last finished sync', async () => {
    const library = await openLibrary(USER_A);
    await library.writeBatch({ songs: [RIVER_SONG], displayName: 'Musician A', role: 'member' });
    expect(await library.getMeta()).toMatchObject({ displayName: 'Musician A', role: 'member', songCount: 1, syncedAt: null });
    await library.writeBatch({ songs: [DRAFT_SONG], syncedAt: '2026-12-30T12:00:00Z' });
    const meta = await library.getMeta();
    expect(meta).toMatchObject({ displayName: 'Musician A', songCount: 2, syncedAt: '2026-12-30T12:00:00Z' });
    expect(meta.bytesApprox).toBe(await library.estimateUsage());
  });

  it('estimates the size from the stored rows, in bytes', async () => {
    const library = await openLibrary(USER_A);
    expect(await library.estimateUsage()).toBe(0);
    const accents = { id: 'cat', name: 'Canción', slug: 'x', parent_id: null };
    await library.writeBatch({ categories: [accents] });
    expect(await library.estimateUsage()).toBe(new TextEncoder().encode(JSON.stringify(accents)).length);
  });

  it('stores nothing of a batch that fails', async () => {
    const library = await storedForA();
    const broken = { ...DRAFT_SONG, id: undefined as unknown as string };
    await expect(library.writeBatch({ songs: [{ ...RIVER_SONG, title: 'Changed' }, broken] })).rejects.toThrow();
    expect((await library.getSong('song-river'))?.title).toBe('River Song');
  });
});

describe('refreshing (Story 4.3.4, #360)', () => {
  it('drops every row the server no longer gives, in the same write that completes the sync', async () => {
    const library = await storedForA();
    await library.writeBatch({
      keep: { songs: ['song-river'], songbooks: ['book-a'], categories: ['cat-lang'], playlists: ['pl-moon'] },
      syncedAt: '2026-12-31T12:00:00Z',
    });
    expect((await library.getSongs()).map((song) => song.id)).toEqual(['song-river']);
    expect((await library.getSongbooks()).map((row) => row.id)).toEqual(['book-a']);
    expect((await library.getCategories()).map((row) => row.id)).toEqual(['cat-lang']);
    expect((await library.getPlaylists()).map((row) => row.id)).toEqual(['pl-moon']);
    expect(await library.getMeta()).toMatchObject({ songCount: 1, syncedAt: '2026-12-31T12:00:00Z' });
  });

  it('drops the items of a playlist together with the playlist', async () => {
    const library = await storedForA();
    await library.writeBatch({ keep: { playlists: ['pl-old'] } });
    expect((await storedRows()).playlistItems).toBe(0);
  });

  it('leaves the stores alone that a write does not name', async () => {
    const library = await storedForA();
    await library.writeBatch({ keep: { songs: [] } });
    expect(await storedRows()).toMatchObject({ songs: 0, songbooks: 2, categories: 2, playlists: 3 });
  });

  it('remembers why a copy is partial until a full sync', async () => {
    const library = await openLibrary(USER_A);
    expect((await library.getMeta()).partial).toBeNull();
    await library.writeBatch({ songs: [RIVER_SONG], partial: 'storage-full', syncedAt: '2026-12-31T12:00:00Z' });
    await library.writeBatch({ songs: [DRAFT_SONG] });
    expect((await library.getMeta()).partial).toBe('storage-full');
    await library.writeBatch({ partial: null });
    expect((await library.getMeta()).partial).toBeNull();
  });

  it('tells whether this device holds anything, also after an interrupted first sync', async () => {
    expect(await hasLibrary()).toBe(false);
    await openLibrary(USER_A);
    expect(await hasLibrary()).toBe(true);
    await wipeLibrary();
    expect(await hasLibrary()).toBe(false);
  });
});
