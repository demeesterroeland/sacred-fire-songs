/**
 * The offline library on this device (Story 4.3.3, #359; Epic 4.3, #357): one IndexedDB database that holds the text
 * library of ONE signed-in user, for reading without a connection.
 *
 * Written only by the sync engine (Story 4.3.4), read only by the offline shell and the offline state of the app;
 * online pages never import it. No React and no Supabase calls in here.
 */
import type { Song } from '@/lib/songUtils';
import { FAVORITES_TITLE } from '@/lib/playlists/favorites';
import { mapCompositionToSong, type CompositionRow } from '@/lib/songs/queries';
import { sortVersions } from '@/lib/songs/versionOrder';
import type { VersionSourceRow } from '@/lib/songs/versionSources';

export const LIBRARY_DB_NAME = 'sfs-offline-library';
/**
 * Raise it whenever a stored shape changes: a copy of another version is thrown away and synced again. It starts at 2,
 * because IndexedDB has no version 0 and the tests need an older one.
 */
export const LIBRARY_SCHEMA_VERSION = 2;

/** A version as the song page reads it (`SONG_SELECT`), plus `catalog_source_id`. */
export type StoredSongVersion = NonNullable<CompositionRow['song_versions']>[number] & {
  id: string;
  version_name?: string | null;
  capo?: number | null;
  tuning?: string | null;
  beats?: string | null;
  song_note?: string | null;
  catalog_source_id?: string | null;
  youtube_url?: string | null;
  spotify_url?: string | null;
  soundcloud_url?: string | null;
  song_version_sources?: VersionSourceRow[] | null;
};

export interface StoredTranslation {
  id: string;
  language: string;
  title?: string | null;
  lyrics?: string | null;
  translator?: string | null;
}

/** The detail row of a song (`SONG_SELECT` with `id`, `created_at` and `catalog_slug`); list cards are mapped from it. */
export type StoredSong = Omit<CompositionRow, 'song_versions' | 'song_translations'> & {
  catalog_slug?: string | null;
  song_versions: StoredSongVersion[] | null;
  song_translations: StoredTranslation[] | null;
};

export interface StoredSongbook {
  id: string;
  title: string;
  short_name?: string | null;
  compiler?: string | null;
  community?: string | null;
  year?: number | null;
  languages?: string[] | null;
  attribution?: string | null;
}

export interface StoredCategory {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
}

export interface StoredPlaylist {
  id: string;
  title: string;
  description: string | null;
  is_public: boolean | null;
  owner_id: string;
  created_at: string;
}

/** A playlist item points at a version; `composition_id` is the song of that version. */
export interface StoredPlaylistItem {
  id: string;
  song_version_id: string;
  composition_id: string;
  order_index: number;
  created_at?: string;
  transposition_override: number | null;
}

/**
 * Why a copy holds only a part of the songs: the first sync was cut short after the playlists (`interrupted`), or the
 * browser had no room for the whole catalogue (`storage-full`).
 */
export type PartialReason = 'interrupted' | 'storage-full';

export interface LibraryMeta {
  ownerUserId: string;
  displayName: string | null;
  role: string | null;
  /** When the last sync finished; null while there is no usable copy. */
  syncedAt: string | null;
  /** Null for a copy with every song. */
  partial: PartialReason | null;
  schemaVersion: number;
  songCount: number;
  bytesApprox: number;
}

/** What one write stores. Rows are added or replaced by id; a list of ids replaces the stored list. */
export interface LibraryBatch {
  songs?: StoredSong[];
  songbooks?: StoredSongbook[];
  categories?: StoredCategory[];
  /** A playlist replaces its stored version together with all its items. */
  playlists?: (StoredPlaylist & { items: StoredPlaylistItem[] })[];
  favoriteIds?: string[];
  /** Newest first. */
  recentlyViewedIds?: string[];
  displayName?: string | null;
  role?: string | null;
  /**
   * The ids that may stay, per store: every other row goes, before anything of this batch is written (so the room is
   * free first). For what was deleted, or is no longer visible to this user.
   */
  keep?: Partial<Record<'songs' | 'songbooks' | 'categories' | 'playlists', readonly string[]>>;
  /** Set when a sync has stored something usable: from then on the offline pages show the copy. */
  syncedAt?: string;
  partial?: PartialReason | null;
}

export type PlaylistSummary = StoredPlaylist & {
  itemCount: number;
  /** The song of every item, in playlist order. */
  songIds: string[];
};

export type PlaylistDetail = StoredPlaylist & {
  /** In playlist order; `song` is null when the song itself is not on this device. */
  items: (StoredPlaylistItem & { song: StoredSong | null })[];
};

export interface OfflineLibrary {
  /** True when there is no complete copy for this user yet. */
  readonly needsFullSync: boolean;
  writeBatch(batch: LibraryBatch): Promise<void>;
  getMeta(): Promise<LibraryMeta>;
  /** Every song as a list card, newest first (the order of the song list). */
  getSongs(): Promise<Song[]>;
  /** One song as the song page reads it, versions in their usual order; null when it is not on this device. */
  getSong(id: string): Promise<StoredSong | null>;
  /** Newest first, without "My Favorites" (see `getFavoriteIds`). */
  getPlaylists(): Promise<PlaylistSummary[]>;
  getPlaylist(id: string): Promise<PlaylistDetail | null>;
  getFavoriteIds(): Promise<string[]>;
  /** Newest first. */
  getRecentlyViewedIds(): Promise<string[]>;
  getSongbooks(): Promise<StoredSongbook[]>;
  getCategories(): Promise<StoredCategory[]>;
  /** The size of the stored rows (without `meta`) as JSON, in bytes: an estimate, the browser stores them its own way. */
  estimateUsage(): Promise<number>;
  close(): void;
}

type StoreName = 'meta' | 'songs' | 'songbooks' | 'categories' | 'playlists' | 'playlistItems' | 'favorites' | 'recentlyViewed';

/** Every store with its key; `meta` has one record under `META_KEY`. */
const STORES: Record<StoreName, IDBObjectStoreParameters | undefined> = {
  meta: undefined,
  songs: { keyPath: 'id' },
  songbooks: { keyPath: 'id' },
  categories: { keyPath: 'id' },
  playlists: { keyPath: 'id' },
  playlistItems: { keyPath: 'id' },
  favorites: { keyPath: 'id' },
  recentlyViewed: { keyPath: 'position' },
};
const STORE_NAMES = Object.keys(STORES) as StoreName[];
/** The key of the one `meta` record; public/sw.js reads it too. */
export const META_KEY = 'library';
const ITEMS_BY_PLAYLIST = 'playlist_id';

/** The copy on this device belongs to somebody else now (or was wiped): this handle may not touch it any more. */
export class LibraryOwnerError extends Error {
  constructor() {
    super('The offline library was wiped or belongs to another user');
    this.name = 'LibraryOwnerError';
  }
}

function resultOf<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function committed(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error ?? new DOMException('The transaction was aborted', 'AbortError'));
  });
}

/** Runs `work` in one transaction: everything it did is stored, or (on any error) nothing is. */
async function transact<T>(
  db: IDBDatabase,
  stores: StoreName[],
  mode: IDBTransactionMode,
  work: (tx: IDBTransaction) => Promise<T>
): Promise<T> {
  const tx = db.transaction(stores, mode);
  const done = committed(tx);
  done.catch(() => undefined); // reported below; a failing `work` must not leave it unhandled
  try {
    const result = await work(tx);
    await done;
    return result;
  } catch (error) {
    try {
      tx.abort();
    } catch {
      // Already finished or aborted.
    }
    throw tx.error ?? error;
  }
}

function openCurrentVersion(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(LIBRARY_DB_NAME, LIBRARY_SCHEMA_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      // No migrations: the copy can always be synced again, so an older one is thrown away.
      for (const old of [...db.objectStoreNames]) db.deleteObjectStore(old);
      for (const name of STORE_NAMES) {
        const store = db.createObjectStore(name, STORES[name]);
        if (name === 'playlistItems') store.createIndex(ITEMS_BY_PLAYLIST, ITEMS_BY_PLAYLIST);
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      // Never hold up another tab that needs a newer version or deletes the database.
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  });
}

/** The database in the version of this build. A newer copy (the app was rolled back) is thrown away as well. */
async function openDatabase(): Promise<IDBDatabase> {
  try {
    return await openCurrentVersion();
  } catch (error) {
    if ((error as DOMException | null)?.name !== 'VersionError') throw error;
    await resultOf(indexedDB.deleteDatabase(LIBRARY_DB_NAME));
    return openCurrentVersion();
  }
}

/** Opens the database as it is, whatever its version; null (and nothing created) when this device has none. */
function openExistingDatabase(): Promise<IDBDatabase | null> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(LIBRARY_DB_NAME);
    let missing = false;
    request.onupgradeneeded = () => {
      missing = true;
      request.transaction?.abort();
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => (missing ? resolve(null) : reject(request.error));
  });
}

const readMeta = (tx: IDBTransaction) =>
  resultOf(tx.objectStore('meta').get(META_KEY) as IDBRequest<LibraryMeta | undefined>);

const emptyMeta = (userId: string): LibraryMeta => ({
  ownerUserId: userId,
  displayName: null,
  role: null,
  syncedAt: null,
  partial: null,
  schemaVersion: LIBRARY_SCHEMA_VERSION,
  songCount: 0,
  bytesApprox: 0,
});

/** Every row of a store, in key order. */
const allOf = <T>(tx: IDBTransaction, name: StoreName) => resultOf(tx.objectStore(name).getAll() as IDBRequest<T[]>);

const compareIds = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

type Dated = { id: string; created_at: string };

const newerFirst = (a: Dated, b: Dated) => Date.parse(b.created_at) - Date.parse(a.created_at);

/** The order of the online song list (`songsQuery`): newest first, then `id` descending. */
const compareSongs = (a: Dated, b: Dated) => newerFirst(a, b) || compareIds(b.id, a.id);

/** The order of the online playlists (`fetchPlaylists`): newest first, then `id` ascending. */
const comparePlaylists = (a: Dated, b: Dated) => newerFirst(a, b) || compareIds(a.id, b.id);

/** The order of the playlist page (`fetchPlaylistItems`): `order_index`, then the oldest, then `id`. */
const compareItems = (a: StoredPlaylistItem, b: StoredPlaylistItem) =>
  a.order_index - b.order_index || compareIds(a.created_at ?? '', b.created_at ?? '') || compareIds(a.id, b.id);

async function songById(tx: IDBTransaction, id: string): Promise<StoredSong | null> {
  const row = await resultOf(tx.objectStore('songs').get(id) as IDBRequest<StoredSong | undefined>);
  return row ? { ...row, song_versions: sortVersions(row.song_versions) } : null;
}

async function storedBytes(tx: IDBTransaction): Promise<number> {
  const encoder = new TextEncoder();
  let bytes = 0;
  for (const name of STORE_NAMES) {
    if (name === 'meta') continue;
    for (const row of await allOf(tx, name)) bytes += encoder.encode(JSON.stringify(row)).length;
  }
  return bytes;
}

/** Replaces the whole content of a store. */
function replaceAll(store: IDBObjectStore, rows: readonly unknown[]) {
  store.clear();
  for (const row of rows) store.put(row);
}

/** Deletes every row of a store whose id is not in `keep`; a playlist goes together with its items. */
async function keepOnly(tx: IDBTransaction, name: StoreName, keep: readonly string[]) {
  const wanted = new Set<IDBValidKey>(keep);
  const store = tx.objectStore(name);
  for (const key of await resultOf(store.getAllKeys())) {
    if (wanted.has(key)) continue;
    store.delete(key);
    if (name === 'playlists') await deleteItems(tx, key);
  }
}

async function deleteItems(tx: IDBTransaction, playlistId: IDBValidKey) {
  const store = tx.objectStore('playlistItems');
  for (const key of await resultOf(store.index(ITEMS_BY_PLAYLIST).getAllKeys(playlistId))) store.delete(key);
}

function libraryOf(db: IDBDatabase, userId: string, needsFullSync: boolean): OfflineLibrary {
  /**
   * Every read and write checks the owner inside its own transaction, so a sync that is still running when somebody
   * signs out or another user signs in cannot put rows back, or read those of the next user.
   */
  const asOwner = <T>(
    stores: StoreName[],
    mode: IDBTransactionMode,
    work: (tx: IDBTransaction, meta: LibraryMeta) => Promise<T>
  ) =>
    transact(db, [...new Set<StoreName>(['meta', ...stores])], mode, async (tx) => {
      const meta = await readMeta(tx);
      if (meta?.ownerUserId !== userId) throw new LibraryOwnerError();
      return work(tx, meta);
    });

  return {
    needsFullSync,

    writeBatch: (batch) =>
      asOwner(STORE_NAMES, 'readwrite', async (tx, meta) => {
        for (const [name, ids] of Object.entries(batch.keep ?? {})) await keepOnly(tx, name as StoreName, ids);
        for (const song of batch.songs ?? []) tx.objectStore('songs').put(song);
        for (const songbook of batch.songbooks ?? []) tx.objectStore('songbooks').put(songbook);
        for (const category of batch.categories ?? []) tx.objectStore('categories').put(category);
        for (const { items, ...playlist } of batch.playlists ?? []) {
          tx.objectStore('playlists').put(playlist);
          await deleteItems(tx, playlist.id);
          for (const item of items) tx.objectStore('playlistItems').put({ ...item, playlist_id: playlist.id });
        }
        if (batch.favoriteIds) replaceAll(tx.objectStore('favorites'), batch.favoriteIds.map((id) => ({ id })));
        if (batch.recentlyViewedIds) {
          replaceAll(tx.objectStore('recentlyViewed'), batch.recentlyViewedIds.map((id, position) => ({ position, id })));
        }
        const next: LibraryMeta = {
          ...meta,
          displayName: batch.displayName === undefined ? meta.displayName : batch.displayName,
          role: batch.role === undefined ? meta.role : batch.role,
          syncedAt: batch.syncedAt ?? meta.syncedAt,
          partial: batch.partial === undefined ? (meta.partial ?? null) : batch.partial,
          songCount: await resultOf(tx.objectStore('songs').count()),
          // Reads every row, so only at the end of a sync.
          bytesApprox: batch.syncedAt ? await storedBytes(tx) : meta.bytesApprox,
        };
        tx.objectStore('meta').put(next, META_KEY);
      }),

    getMeta: () => asOwner([], 'readonly', async (_tx, meta) => meta),

    getFavoriteIds: () =>
      asOwner(['favorites'], 'readonly', async (tx) =>
        (await allOf<{ id: string }>(tx, 'favorites')).map((row) => row.id)
      ),

    getSongs: () =>
      asOwner(['songs', 'favorites'], 'readonly', async (tx) => {
        const rows = await allOf<StoredSong>(tx, 'songs');
        const favourites = new Set((await allOf<{ id: string }>(tx, 'favorites')).map((row) => row.id));
        return rows.sort(compareSongs).map((row) => mapCompositionToSong(row, favourites));
      }),

    getSong: (id) => asOwner(['songs'], 'readonly', (tx) => songById(tx, id)),

    getPlaylists: () =>
      asOwner(['playlists', 'playlistItems'], 'readonly', async (tx) => {
        const rows = (await allOf<StoredPlaylist>(tx, 'playlists')).filter((row) => row.title !== FAVORITES_TITLE);
        const index = tx.objectStore('playlistItems').index(ITEMS_BY_PLAYLIST);
        return Promise.all(
          rows.sort(comparePlaylists).map(async (row) => {
            const items = await resultOf(index.getAll(row.id) as IDBRequest<StoredPlaylistItem[]>);
            return { ...row, itemCount: items.length, songIds: items.sort(compareItems).map((item) => item.composition_id) };
          })
        );
      }),

    getPlaylist: (id) =>
      asOwner(['playlists', 'playlistItems', 'songs'], 'readonly', async (tx) => {
        const row = await resultOf(tx.objectStore('playlists').get(id) as IDBRequest<StoredPlaylist | undefined>);
        if (!row) return null;
        const index = tx.objectStore('playlistItems').index(ITEMS_BY_PLAYLIST);
        const items = await resultOf(index.getAll(id) as IDBRequest<StoredPlaylistItem[]>);
        items.sort(compareItems);
        return {
          ...row,
          items: await Promise.all(items.map(async (item) => ({ ...item, song: await songById(tx, item.composition_id) }))),
        };
      }),

    getRecentlyViewedIds: () =>
      asOwner(['recentlyViewed'], 'readonly', async (tx) =>
        (await allOf<{ id: string }>(tx, 'recentlyViewed')).map((row) => row.id)
      ),

    getSongbooks: () => asOwner(['songbooks'], 'readonly', (tx) => allOf<StoredSongbook>(tx, 'songbooks')),

    getCategories: () => asOwner(['categories'], 'readonly', (tx) => allOf<StoredCategory>(tx, 'categories')),

    estimateUsage: () => asOwner(STORE_NAMES, 'readonly', storedBytes),

    close: () => db.close(),
  };
}

/** Counts the wipes on this page, so an open that was already busy cannot claim the store again after one. */
let wipes = 0;

/**
 * Opens the library for this user. A copy that belongs to somebody else is wiped first, in the same transaction that
 * makes this user the owner, so nothing of the previous user can be read.
 */
export async function openLibrary(userId: string): Promise<OfflineLibrary> {
  const wipesBefore = wipes;
  const db = await openDatabase();
  try {
    const meta = await transact(db, STORE_NAMES, 'readwrite', async (tx) => {
      const stored = await readMeta(tx);
      if (wipes !== wipesBefore) throw new LibraryOwnerError();
      if (stored?.ownerUserId === userId) return stored;
      for (const name of STORE_NAMES) tx.objectStore(name).clear();
      const fresh = emptyMeta(userId);
      tx.objectStore('meta').put(fresh, META_KEY);
      return fresh;
    });
    return libraryOf(db, userId, meta.syncedAt === null);
  } catch (error) {
    db.close();
    throw error;
  }
}

/** True when this device holds a copy of anybody, also one that is not complete. Creates nothing. */
export async function hasLibrary(): Promise<boolean> {
  const db = await openExistingDatabase();
  if (!db) return false;
  try {
    if (!db.objectStoreNames.contains('meta')) return false;
    return (await transact(db, ['meta'], 'readonly', readMeta)) !== undefined;
  } finally {
    db.close();
  }
}

/**
 * The usable copy on this device, opened for the user it belongs to; null without one. For the offline shell, which
 * cannot ask the server who is signed in. Never creates, wipes or upgrades anything.
 */
export async function openStoredLibrary(): Promise<OfflineLibrary | null> {
  const db = await openExistingDatabase();
  if (!db) return null;
  let library: OfflineLibrary | null = null;
  try {
    const meta =
      db.version === LIBRARY_SCHEMA_VERSION ? await transact(db, ['meta'], 'readonly', readMeta) : undefined;
    if (meta?.syncedAt) library = libraryOf(db, meta.ownerUserId, false);
  } finally {
    if (!library) db.close();
  }
  return library;
}

/** Empties the library on this device, whoever owns it: sign-out, Offline Mode off, another user. */
export async function wipeLibrary(): Promise<void> {
  wipes += 1;
  const db = await openExistingDatabase();
  if (!db) return;
  try {
    const stores = [...db.objectStoreNames] as StoreName[];
    if (stores.length === 0) return;
    await transact(db, stores, 'readwrite', async (tx) => {
      for (const name of stores) tx.objectStore(name).clear();
    });
  } finally {
    db.close();
  }
}
