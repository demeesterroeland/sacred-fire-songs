/**
 * The sync engine of the offline library (Story 4.3.4, #360): what it stores, in which order, and when it must stop.
 * Behaviour: testing/bdd/features/offline/offline-library.feature.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openLibrary, openStoredLibrary, wipeLibrary, type LibraryBatch, type OfflineLibrary } from '@/lib/offline/libraryStore';
import { isStale, syncLibrary, SYNC_REQUEST_LIMIT_MS } from '@/lib/offline/sync';
import { installFreshIndexedDb } from '../../../../bdd/support/offlineLibraryHarness';
import { DRAFT_SONG, FULL_BATCH, RIVER_SONG, USER_A, USER_B } from '../../../../support/offlineLibraryFixture';
import { fakeServer, tablesOfUserA, type FakeServer } from '../../../../support/offlineSyncFixture';

const NOW = '2026-12-31T12:00:00.000Z';
const USER = { id: USER_A, displayName: 'Mia', role: 'musician' };
const OTHER_SONG = { ...RIVER_SONG, id: 'song-other', title: 'Other Song', owner_id: USER_B, is_public: true };

const sync = (server: FakeServer, extra: Partial<Parameters<typeof syncLibrary>[0]> = {}) =>
  syncLibrary({ client: server.client, user: USER, isCurrentUser: async () => true, now: () => new Date(NOW), ...extra });

/** The library of the browser with a look at every write, which may fail like a full disk. */
function watched(fail: (batch: LibraryBatch) => boolean = () => false) {
  const writes: LibraryBatch[] = [];
  const open = async (userId: string): Promise<OfflineLibrary> => {
    const library = await openLibrary(userId);
    return {
      ...library,
      writeBatch: async (batch) => {
        if (fail(batch)) throw new DOMException('No room', 'QuotaExceededError');
        writes.push(batch);
        await library.writeBatch(batch);
      },
    };
  };
  return { open, writes };
}

const stored = async () => (await openStoredLibrary())!;

beforeEach(() => {
  installFreshIndexedDb();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('a full sync', () => {
  it('stores everything the user can read, in the shape of the store', async () => {
    expect(await sync(fakeServer())).toBe('complete');
    const library = await stored();
    expect(await library.getMeta()).toMatchObject({
      ownerUserId: USER_A, displayName: 'Mia', role: 'musician', syncedAt: NOW, partial: null, songCount: 2,
    });
    expect((await library.getSongs()).map((song) => song.id)).toEqual(['song-draft', 'song-river']);
    expect((await library.getSong('song-river'))?.song_translations).toEqual(RIVER_SONG.song_translations);
    expect(await library.getSongbooks()).toEqual(FULL_BATCH.songbooks);
    expect(await library.getCategories()).toHaveLength(2);
    expect((await library.getPlaylist('pl-moon'))?.items.map((item) => [item.song?.id, item.transposition_override])).toEqual([
      ['song-river', -2], ['song-draft', null],
    ]);
    expect(await library.getFavoriteIds()).toEqual(['song-river']);
    expect(await library.getRecentlyViewedIds()).toEqual(['song-draft', 'song-river']);
    expect((await library.getMeta()).bytesApprox).toBeGreaterThan(0);
  });

  it('writes the playlists first, then their songs, then the catalogue, then favourites and recently viewed', async () => {
    const server = fakeServer({ ...tablesOfUserA(), compositions: [RIVER_SONG, DRAFT_SONG, OTHER_SONG] as never });
    const { open, writes } = watched();
    await sync(server, { open });
    const steps = writes.map((batch) =>
      batch.playlists ? 'playlists' : batch.songs ? batch.songs.map((song) => song.id).sort().join('+') : batch.favoriteIds ? 'rest' : 'mark'
    );
    expect(steps).toEqual(['playlists', 'song-draft+song-river', 'mark', 'song-draft+song-other+song-river', 'rest']);
  });

  it('reads on until an empty answer, also when the server gives less than asked', async () => {
    const songs = Array.from({ length: 7 }, (_, i) => ({ ...RIVER_SONG, id: `song-${i}` }));
    await sync(fakeServer({ ...tablesOfUserA(), compositions: songs as never }, 2));
    expect((await (await stored()).getMeta()).songCount).toBe(7);
  });

  it('has every song of the own playlists before the catalogue, also when the server gives less than asked', async () => {
    const { open, writes } = watched();
    await sync(fakeServer(tablesOfUserA(), 1), { open });
    const early = writes.slice(0, writes.findIndex((batch) => batch.partial === 'interrupted'));
    expect(early.flatMap((batch) => batch.songs ?? []).map((song) => song.id).sort()).toEqual(['song-draft', 'song-river']);
  });

  it('leaves out the drafts and private playlists of others that an admin may read', async () => {
    const tables = tablesOfUserA();
    tables.compositions.push({ ...OTHER_SONG, id: 'song-foreign-draft', is_public: false } as never);
    tables.playlists.push({ id: 'pl-foreign', title: 'Not yours', owner_id: USER_B, is_public: false, created_at: '2026-10-01T10:00:00Z' });
    await sync(fakeServer({ ...tables, compositions: [...tables.compositions] }));
    const library = await stored();
    expect(await library.getSong('song-foreign-draft')).toBeNull();
    expect(await library.getPlaylist('pl-foreign')).toBeNull();
  });

  it('takes the favourites from the own favourites playlist only', async () => {
    const tables = tablesOfUserA();
    tables.playlists.unshift({ id: 'pl-fav-b', title: 'My Favorites', owner_id: USER_B, is_public: true, created_at: '2026-01-01T10:00:00Z' });
    tables.playlist_items.push({ id: 'item-b', playlist_id: 'pl-fav-b', song_version_id: 'draft-original', order_index: 0, song_versions: { composition_id: 'song-draft' } });
    await sync(fakeServer(tables));
    expect(await (await stored()).getFavoriteIds()).toEqual(['song-river']);
  });

  it('stores every song the user has viewed, for the filter on new songs', async () => {
    const tables = tablesOfUserA();
    tables.song_views = Array.from({ length: 60 }, (_, i) => ({ user_id: USER_A, song_id: `song-${i}`, viewed_at: new Date(Date.UTC(2026, 11, 1, 0, 60 - i)).toISOString() }));
    await sync(fakeServer(tables));
    expect(await (await stored()).getRecentlyViewedIds()).toEqual(tables.song_views.map((view) => view.song_id));
  });

  it('skips a playlist item whose song this user cannot see', async () => {
    const tables = tablesOfUserA();
    tables.playlist_items.push({ id: 'item-hidden', playlist_id: 'pl-moon', song_version_id: 'hidden', order_index: 9, song_versions: null });
    await sync(fakeServer(tables));
    expect((await (await stored()).getPlaylist('pl-moon'))?.items).toHaveLength(2);
  });
});

describe('a refresh', () => {
  it('removes what was deleted or is no longer visible', async () => {
    const server = fakeServer({ ...tablesOfUserA(), compositions: [RIVER_SONG, DRAFT_SONG, OTHER_SONG] as never });
    await sync(server);
    server.tables.compositions = [RIVER_SONG] as never;
    server.tables.playlists = server.tables.playlists.filter((row) => row.id !== 'pl-old');
    await sync(server);
    const library = await stored();
    expect((await library.getSongs()).map((song) => song.id)).toEqual(['song-river']);
    expect((await library.getPlaylists()).map((row) => row.id)).toEqual(['pl-moon']);
  });

  it('keeps the old copy and its time when the server fails halfway', async () => {
    const server = fakeServer();
    await sync(server);
    server.tables.compositions = [];
    server.before = ({ table }) => (table === 'songbooks' ? { message: 'boom' } : undefined);
    await expect(sync(server, { now: () => new Date('2027-01-01T00:00:00Z') })).rejects.toThrow('boom');
    expect(await (await stored()).getMeta()).toMatchObject({ syncedAt: NOW, songCount: 2 });
  });
});

describe('a first sync that is cut short', () => {
  it('leaves the playlists with their songs usable, and marks the copy', async () => {
    const server = fakeServer();
    server.before = ({ table, ids }) => (table === 'compositions' && !ids ? { message: 'connection lost' } : undefined);
    await expect(sync(server)).rejects.toThrow('connection lost');
    const library = await stored();
    expect(await library.getMeta()).toMatchObject({ partial: 'interrupted', songCount: 2 });
    expect(isStale(await library.getMeta(), new Date(NOW))).toBe(true);
  });

  it('is not usable when there was no playlist song to keep', async () => {
    const server = fakeServer({ ...tablesOfUserA(), playlist_items: [] });
    server.before = ({ table }) => (table === 'compositions' ? { message: 'connection lost' } : undefined);
    await expect(sync(server)).rejects.toThrow('connection lost');
    expect(await openStoredLibrary()).toBeNull();
  });

  it('gives up on a server that does not answer', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const silent = { from: () => new Proxy({}, { get: (_t, name) => (name === 'then' ? () => undefined : function chain(this: unknown) { return this; }) }) };
    let failure: Error | undefined;
    void sync({ ...fakeServer(), client: silent as never }).catch((error) => (failure = error));
    // IndexedDB answers in real time, the limit runs on the fake clock.
    for (let turn = 0; turn < 50 && !failure; turn++) {
      await new Promise((resolve) => setImmediate(resolve));
      if (vi.getTimerCount() > 0) await vi.advanceTimersByTimeAsync(SYNC_REQUEST_LIMIT_MS);
    }
    expect(failure?.message).toBe('No answer from the server');
  });
});

describe('storage full', () => {
  const catalogue = () => fakeServer({ ...tablesOfUserA(), compositions: [RIVER_SONG, DRAFT_SONG, OTHER_SONG] as never });
  const needsRoomForOther = (batch: LibraryBatch) => Boolean(batch.songs?.some((song) => song.id === 'song-other'));

  it('keeps the songs of the own playlists and says the copy is partial', async () => {
    const { open } = watched(needsRoomForOther);
    expect(await sync(catalogue(), { open })).toBe('storage-full');
    const library = await stored();
    expect(await library.getMeta()).toMatchObject({ partial: 'storage-full', songCount: 2, syncedAt: NOW });
    expect(await library.getFavoriteIds()).toEqual(['song-river']);
    expect(await library.getSongbooks()).toHaveLength(2);
  });

  it('frees the room of the other songs when a refresh no longer fits', async () => {
    const server = catalogue();
    await sync(server);
    const { open } = watched(needsRoomForOther);
    await sync(server, { open });
    expect(await (await stored()).getSong('song-other')).toBeNull();
  });

  it('is complete again once there is room', async () => {
    const server = catalogue();
    await sync(server, { open: watched(needsRoomForOther).open });
    expect(await sync(server)).toBe('complete');
    expect(await (await stored()).getMeta()).toMatchObject({ partial: null, songCount: 3 });
  });
});

describe('another user or nobody', () => {
  it('stores nothing when the user is no longer signed in', async () => {
    expect(await sync(fakeServer(), { isCurrentUser: async () => false })).toBe('stopped');
    expect(await openStoredLibrary()).toBeNull();
  });

  it('stops before the next write when the session ended during a request, and removes nothing', async () => {
    const server = fakeServer();
    await sync(server);
    let signedIn = true;
    // Without a session the server answers with public rows only, without an error.
    server.before = ({ table }) => void (table === 'songbooks' && (signedIn = false));
    server.tables.compositions = [RIVER_SONG] as never;
    expect(await sync(server, { isCurrentUser: async () => signedIn })).toBe('stopped');
    expect(await (await stored()).getSong('song-draft')).not.toBeNull();
  });

  it('cannot put rows back after a wipe', async () => {
    const server = fakeServer();
    let wiped = false;
    const { open } = watched();
    const openThenWipe = async (userId: string) => {
      const library = await open(userId);
      return { ...library, writeBatch: async (batch: LibraryBatch) => {
        if (!batch.playlists && !wiped) { wiped = true; await wipeLibrary(); }
        return library.writeBatch(batch);
      } };
    };
    expect(await sync(server, { open: openThenWipe })).toBe('stopped');
    expect(await openStoredLibrary()).toBeNull();
  });
});

describe('when a copy is stale', () => {
  const meta = { ownerUserId: USER_A, displayName: null, role: null, schemaVersion: 2, songCount: 1, bytesApprox: 1, partial: null };
  it.each([
    ['never synced', { ...meta, syncedAt: null }, true],
    ['59 minutes old', { ...meta, syncedAt: '2026-12-31T11:01:00Z' }, false],
    ['more than an hour old', { ...meta, syncedAt: '2026-12-31T10:59:00Z' }, true],
    ['from the future (the clock was wrong)', { ...meta, syncedAt: '2027-06-01T00:00:00Z' }, true],
    ['fresh, but cut short', { ...meta, syncedAt: '2026-12-31T11:59:00Z', partial: 'interrupted' as const }, true],
    ['fresh, but partial for lack of room', { ...meta, syncedAt: '2026-12-31T11:59:00Z', partial: 'storage-full' as const }, false],
  ])('%s', (_name, value, expected) => {
    expect(isStale(value, new Date(NOW))).toBe(expected);
  });
});
