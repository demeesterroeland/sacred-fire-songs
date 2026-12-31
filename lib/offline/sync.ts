/**
 * The sync engine of the offline library (Story 4.3.4, #360; Epic 4.3, #357): copies the text library the signed-in
 * user can read from the server into the store on this device. No React; the Supabase client is given.
 *
 * Every sync is a full one: the tables have no "changed at" to ask for. What the server no longer gives is removed in
 * the same write that marks the sync as finished, so a sync that breaks off never leaves less than there was.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { FAVORITES_TITLE } from '@/lib/playlists/favorites';
import { SONG_SELECT } from '@/lib/songs/songSelect';
import {
  LibraryOwnerError,
  openLibrary,
  type LibraryBatch,
  type LibraryMeta,
  type StoredCategory,
  type StoredPlaylist,
  type StoredPlaylistItem,
  type StoredSong,
  type StoredSongbook,
} from './libraryStore';

/** A copy older than this is refreshed. */
export const STALE_AFTER_MS = 60 * 60 * 1000;
/** How long one request may take. Generous: a page of songs on a slow connection is slow, not lost. */
export const SYNC_REQUEST_LIMIT_MS = 60_000;

/** Songs carry their lyrics, so their pages are smaller than those of the other tables. */
const SONGS_PER_REQUEST = 250;
const ROWS_PER_REQUEST = 1000;
/** Ids travel in the address of the request, which may not get too long. */
const IDS_PER_REQUEST = 100;
/** The last views: "Recently viewed" shows the first of them, the filter on new songs needs them all. */
const VIEWS = ROWS_PER_REQUEST;

const STORED_SONG_SELECT = `id, created_at, catalog_slug, ${SONG_SELECT}`;

export interface SyncUser {
  id: string;
  displayName: string | null;
  role: string | null;
}

export interface SyncOptions {
  client: SupabaseClient;
  user: SyncUser;
  /**
   * Is this user still signed in, according to the session on this device? Asked before every write: without a session
   * the server answers with the public rows only and reports no error, which would look like "the rest was deleted".
   */
  isCurrentUser: () => Promise<boolean>;
  now?: () => Date;
  open?: typeof openLibrary;
}

/** `stopped`: somebody signed out, another user signed in, or the library was wiped meanwhile. */
export type SyncResult = 'complete' | 'storage-full' | 'stopped';

export function isStale(meta: Pick<LibraryMeta, 'syncedAt' | 'partial'>, now: Date): boolean {
  if (!meta.syncedAt || meta.partial === 'interrupted') return true;
  const age = now.getTime() - Date.parse(meta.syncedAt);
  // A negative age: the clock of the device was wrong at the time.
  return !(age >= 0 && age <= STALE_AFTER_MS);
}

type Answer = { data: unknown; error: { message: string } | null };

async function rowsOf<T>(request: PromiseLike<Answer>): Promise<T[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('No answer from the server')), SYNC_REQUEST_LIMIT_MS);
  });
  try {
    const { data, error } = await Promise.race([request, limit]);
    if (error) throw new Error(error.message, { cause: error });
    return (data ?? []) as T[];
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Every row, page by page in the order of `id`. Reads on until an empty page: the server may give less than asked
 * (`max_rows`), so a short page is not the last one.
 */
async function* pagesById<T extends { id: string }>(page: (after: string | null) => PromiseLike<Answer>): AsyncGenerator<T[]> {
  for (let after: string | null = null; ; ) {
    const rows: T[] = await rowsOf<T>(page(after));
    if (rows.length === 0) return;
    yield rows;
    after = rows[rows.length - 1].id;
  }
}

async function allById<T extends { id: string }>(page: (after: string | null) => PromiseLike<Answer>): Promise<T[]> {
  const all: T[] = [];
  for await (const rows of pagesById<T>(page)) all.push(...rows);
  return all;
}

function* chunksOf(ids: readonly string[]): Generator<string[]> {
  for (let i = 0; i < ids.length; i += IDS_PER_REQUEST) yield ids.slice(i, i + IDS_PER_REQUEST);
}

/** One table, or the rows of it that the user owns or everybody may see. */
function pageOf(client: SupabaseClient, table: string, columns: string, size: number, after: string | null, readableBy?: string) {
  let query = client.from(table).select(columns).order('id').limit(size);
  // On top of row-level security: an admin may read the drafts and private playlists of others, the app never lists those.
  if (readableBy) query = query.or(`is_public.eq.true,owner_id.eq.${readableBy}`);
  if (after) query = query.gt('id', after);
  return query;
}

type PlaylistWithItems = StoredPlaylist & { items: StoredPlaylistItem[] };

async function fetchPlaylistsWithItems(client: SupabaseClient, userId: string): Promise<PlaylistWithItems[]> {
  const playlists = await allById<StoredPlaylist>((after) =>
    pageOf(client, 'playlists', 'id, title, description, is_public, owner_id, created_at', ROWS_PER_REQUEST, after, userId)
  );
  type ItemRow = Omit<StoredPlaylistItem, 'composition_id'> & { playlist_id: string; song_versions: { composition_id: string } | null };
  const items = new Map<string, StoredPlaylistItem[]>(playlists.map((playlist) => [playlist.id, []]));
  for (const ids of chunksOf(playlists.map((playlist) => playlist.id))) {
    const rows = await allById<ItemRow>((after) =>
      pageOf(
        client,
        'playlist_items',
        'id, playlist_id, song_version_id, order_index, created_at, transposition_override, song_versions(composition_id)',
        ROWS_PER_REQUEST,
        after
      ).in('playlist_id', ids)
    );
    for (const { playlist_id, song_versions, ...item } of rows) {
      // Without a version the user cannot see the song (any more).
      if (song_versions) items.get(playlist_id)?.push({ ...item, composition_id: song_versions.composition_id });
    }
  }
  return playlists.map((playlist) => ({ ...playlist, items: items.get(playlist.id) ?? [] }));
}

const songIdsOf = (playlists: readonly PlaylistWithItems[]) => [
  ...new Set(playlists.flatMap((playlist) => playlist.items.map((item) => item.composition_id))),
];

/** The one place that knows where favourites live: the oldest own playlist with the fixed title (#553 may change it). */
function favoriteIdsOf(ownPlaylists: readonly PlaylistWithItems[]): string[] {
  const [favorites] = ownPlaylists
    .filter((playlist) => playlist.title === FAVORITES_TITLE)
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  return favorites ? songIdsOf([favorites]) : [];
}

const fetchSongs = (client: SupabaseClient, userId: string, ids: string[]) =>
  allById<StoredSong>((after) => pageOf(client, 'compositions', STORED_SONG_SELECT, ids.length, after, userId).in('id', ids));

const fetchRecentlyViewedIds = async (client: SupabaseClient, userId: string) =>
  (
    await rowsOf<{ song_id: string }>(
      client.from('song_views').select('song_id').eq('user_id', userId).order('viewed_at', { ascending: false }).limit(VIEWS)
    )
  ).map((row) => row.song_id);

const isStorageFull = (error: unknown) => (error as { name?: unknown } | null)?.name === 'QuotaExceededError';

class SyncStopped extends Error {}

async function run({ client, user, isCurrentUser, now = () => new Date(), open = openLibrary }: SyncOptions): Promise<SyncResult> {
  const stopUnlessCurrent = async () => {
    if (!(await isCurrentUser())) throw new SyncStopped();
  };
  await stopUnlessCurrent();
  const library = await open(user.id);
  try {
    const write = async (batch: LibraryBatch) => {
      await stopUnlessCurrent();
      await library.writeBatch(batch);
    };

    const playlists = await fetchPlaylistsWithItems(client, user.id);
    await write({ playlists, displayName: user.displayName, role: user.role });

    const own = playlists.filter((playlist) => playlist.owner_id === user.id);
    const ownSongIds = songIdsOf(own);
    for (const ids of chunksOf(ownSongIds)) await write({ songs: await fetchSongs(client, user.id, ids) });
    // Whoever loses the connection from here on has the playlists already.
    if (library.needsFullSync && ownSongIds.length > 0) await write({ syncedAt: now().toISOString(), partial: 'interrupted' });

    const songIds: string[] = [];
    let full = true;
    const songPages = pagesById<StoredSong>((after) =>
      pageOf(client, 'compositions', STORED_SONG_SELECT, SONGS_PER_REQUEST, after, user.id)
    );
    for await (const songs of songPages) {
      songIds.push(...songs.map((song) => song.id));
      try {
        await write({ songs });
      } catch (error) {
        if (!isStorageFull(error)) throw error;
        full = false;
        break;
      }
    }

    const songbooks = await allById<StoredSongbook>((after) =>
      pageOf(client, 'songbooks', 'id, title, short_name, compiler, community, year, languages, attribution', ROWS_PER_REQUEST, after)
    );
    const categories = await allById<StoredCategory>((after) =>
      pageOf(client, 'categories', 'id, name, slug, parent_id', ROWS_PER_REQUEST, after)
    );
    const rest: LibraryBatch = {
      songbooks,
      categories,
      favoriteIds: favoriteIdsOf(own),
      recentlyViewedIds: await fetchRecentlyViewedIds(client, user.id),
    };
    const finish = (partial: 'storage-full' | null) =>
      write({
        ...rest,
        keep: {
          songs: partial ? ownSongIds : songIds,
          songbooks: songbooks.map((row) => row.id),
          categories: categories.map((row) => row.id),
          playlists: playlists.map((row) => row.id),
        },
        syncedAt: now().toISOString(),
        partial,
      });
    if (full) {
      try {
        await finish(null);
        return 'complete';
      } catch (error) {
        if (!isStorageFull(error)) throw error;
      }
    }
    await finish('storage-full');
    return 'storage-full';
  } finally {
    library.close();
  }
}

/** Throws when the server or the browser fails; what was stored before stays usable. */
export async function syncLibrary(options: SyncOptions): Promise<SyncResult> {
  try {
    return await run(options);
  } catch (error) {
    if (error instanceof SyncStopped || error instanceof LibraryOwnerError) return 'stopped';
    throw error;
  }
}
