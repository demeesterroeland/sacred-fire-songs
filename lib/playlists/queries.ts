/**
 * Playlist reads for a given Supabase session (Story 8.1.7, #713). The client decides who is asking: row-level
 * security applies to every query. The owner / public filters are explicit anyway, because an admin's session can
 * read every member's playlists and the app never lists those (see `lib/playlists/favorites.ts`).
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { FAVORITES_TITLE } from './favorites';

export type PlaylistRow = {
  id: string;
  title: string;
  description: string | null;
  is_public: boolean | null;
  owner_id: string;
};

const PLAYLIST_COLUMNS = 'id, title, description, is_public, owner_id';

/** Which playlists: the user's own, other members' public ones ("shared with me"), or both. */
export type PlaylistFilter = 'all' | 'mine' | 'shared';

/** Newest first, `count` rows from `offset`, with the number of songs. "My Favorites" is not one of them. */
export async function fetchPlaylists(
  supabase: SupabaseClient,
  userId: string,
  filter: PlaylistFilter,
  count: number,
  offset: number
): Promise<(PlaylistRow & { playlist_items: { count: number }[] })[]> {
  let query = supabase.from('playlists').select(`${PLAYLIST_COLUMNS}, playlist_items(count)`).neq('title', FAVORITES_TITLE);
  if (filter === 'mine') query = query.eq('owner_id', userId);
  else if (filter === 'shared') query = query.eq('is_public', true).neq('owner_id', userId);
  else query = query.or(`owner_id.eq.${userId},is_public.eq.true`);
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .order('id')
    .range(offset, offset + count - 1);
  if (error) throw error;
  return (data ?? []) as unknown as (PlaylistRow & { playlist_items: { count: number }[] })[];
}

/** The playlist, when the user may open it as in the app: their own, or a public one. Otherwise null. */
export async function fetchPlaylist(supabase: SupabaseClient, userId: string, id: string): Promise<PlaylistRow | null> {
  const { data, error } = await supabase.from('playlists').select(PLAYLIST_COLUMNS).eq('id', id).maybeSingle();
  if (error) throw error;
  const playlist = data as PlaylistRow | null;
  if (!playlist || (playlist.owner_id !== userId && !playlist.is_public)) return null;
  return playlist;
}

export type PlaylistItemRow = {
  id: string;
  /** Null when this session cannot see the song (any more). */
  song_versions: {
    id: string;
    composition_id: string;
    compositions: { title: string; original_author: string | null; authors: string[] | null } | null;
  } | null;
};

/** Items in the order of the playlist page, `count` rows from `offset`. */
export async function fetchPlaylistItems(
  supabase: SupabaseClient,
  playlistId: string,
  count: number,
  offset: number
): Promise<PlaylistItemRow[]> {
  const { data, error } = await supabase
    .from('playlist_items')
    .select('id, song_versions(id, composition_id, compositions(title, original_author, authors))')
    .eq('playlist_id', playlistId)
    .order('order_index', { ascending: true })
    .order('created_at', { ascending: true })
    .order('id')
    .range(offset, offset + count - 1);
  if (error) throw error;
  return (data ?? []) as unknown as PlaylistItemRow[];
}

export async function countPlaylistItems(supabase: SupabaseClient, playlistId: string): Promise<number> {
  const { count, error } = await supabase
    .from('playlist_items')
    .select('id', { count: 'exact', head: true })
    .eq('playlist_id', playlistId);
  if (error) throw error;
  return count ?? 0;
}
