/**
 * The song list and the public song counts for guests (#962).
 *
 * The list is the same for every visitor who is not signed in, and bots ask for it all day. Reading it per visitor
 * made the list query about 90% of the database time. Here it is read once per `GUEST_SONGS_REVALIDATE_SECONDS` (or
 * until `invalidateGuestSongs()` is called after an edit) and served from Next.js' data cache.
 *
 * Nothing user specific may get into these entries:
 * - the client is anonymous and cookieless (no session, so row-level security shows public rows only), and
 * - the queries add `is_public = true` on top, so even a policy that lets `anon` read more cannot leak a private song;
 * - the cache key has no per-user part; a signed-in visitor never reads from here (see `fetchSongsServer`).
 *
 * The list is cached as gzip + base64: the data cache refuses (silently) an entry above 2 MB, and the whole catalogue
 * with its lyrics is close to that.
 */
import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js';
import { unstable_cache } from 'next/cache';
import { gunzipSync, gzipSync } from 'node:zlib';
import type { Song } from '@/lib/songUtils';
import { fetchAllSongRows, mapCompositionToSong } from '@/lib/songs/queries';
import { GUEST_SONGS_REVALIDATE_SECONDS, GUEST_SONGS_TAG } from '@/lib/songs/guestSongsTag';

export { GUEST_SONGS_REVALIDATE_SECONDS, GUEST_SONGS_TAG, invalidateGuestSongs } from '@/lib/songs/guestSongsTag';

export interface PublicSongCounts {
  total: number;
  chords: number;
  melody: number;
}

/** A client without cookies and without a stored session: always the `anon` role. Never use a cookie client here. */
function createAnonClient(): SupabaseClient {
  const isDev = process.env.NODE_ENV === 'development';
  return createSupabaseClient(
    (isDev ? process.env.NEXT_PUBLIC_SUPABASE_URL_DEV : process.env.NEXT_PUBLIC_SUPABASE_URL)!,
    (isDev ? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)!,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
  );
}

/** Every public song, in the shape of the song list. Throws on a database error, so a failure is never cached. */
export async function loadPublicSongs(client: SupabaseClient): Promise<Song[]> {
  const { data, error } = await fetchAllSongRows(client, undefined, { publicOnly: true });
  if (error) throw new Error(error.message);
  return data.map((row) => mapCompositionToSong(row));
}

/** Public songs, public songs with chords, public songs with melody. Throws on a database error. */
export async function loadPublicSongCounts(client: SupabaseClient): Promise<PublicSongCounts> {
  const count = async (flag?: 'has_chords' | 'has_melody') => {
    let q = client.from('compositions').select('id', { count: 'exact', head: true }).eq('is_public', true);
    if (flag) q = q.eq(flag, true);
    const { count: n, error } = await q;
    if (error) throw new Error(error.message);
    return n ?? 0;
  };
  const [total, chords, melody] = await Promise.all([count(), count('has_chords'), count('has_melody')]);
  return { total, chords, melody };
}

const cacheOptions = { tags: [GUEST_SONGS_TAG], revalidate: GUEST_SONGS_REVALIDATE_SECONDS };

const cachedSongs = unstable_cache(
  async () => gzipSync(JSON.stringify(await loadPublicSongs(createAnonClient()))).toString('base64'),
  ['guest-songs-v1'],
  cacheOptions
);

const cachedCounts = unstable_cache(
  async () => loadPublicSongCounts(createAnonClient()),
  ['guest-song-counts-v1'],
  cacheOptions
);

/**
 * `GUEST_SONGS_CACHE=off` reads the database on every call. For the browser tests only: they write fixture songs
 * straight into the database, which no invalidation sees. Any other value (or none) keeps the cache.
 */
function cacheIsOff(): boolean {
  return process.env.GUEST_SONGS_CACHE === 'off';
}

/** The public song list, from the cache. The same for every guest. */
export async function getGuestSongs(): Promise<Song[]> {
  if (cacheIsOff()) return loadPublicSongs(createAnonClient());
  return JSON.parse(gunzipSync(Buffer.from(await cachedSongs(), 'base64')).toString('utf8')) as Song[];
}

/** The public song counts, from the cache. */
export async function getPublicSongCounts(): Promise<PublicSongCounts> {
  if (cacheIsOff()) return loadPublicSongCounts(createAnonClient());
  return cachedCounts();
}
