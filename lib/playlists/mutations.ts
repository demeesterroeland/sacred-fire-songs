/**
 * Playlist writes for a given Supabase session: the one write path of the Server Actions (browser session) and the
 * MCP library tools (token session, Story 8.1.7, #713). Row-level security decides whether a write is allowed; input
 * is validated by the callers with `lib/validation/schemas.ts`.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { sortVersions } from '@/lib/songs/versionOrder';
import { FAVORITES_TITLE, fetchFavoritesPlaylistId } from './favorites';
import { toIsPublic } from './visibility';

export type NewPlaylist = { ownerId: string; title: string; isPublic: boolean; description?: string | null };

export async function insertPlaylist(supabase: SupabaseClient, { ownerId, title, isPublic, description }: NewPlaylist) {
  return supabase
    .from('playlists')
    .insert({
      owner_id: ownerId,
      title,
      is_public: toIsPublic(isPublic),
      ...(description ? { description } : {}),
    })
    .select('id')
    .maybeSingle();
}

/**
 * All versions of a song, first version first, in the order of the song page (original, variants, translations; each
 * oldest first: lib/songs/versionOrder.ts, #509). A playlist "holds the song" when it holds any of them (#414), and a
 * new add uses the first one. Empty when this session cannot see the song.
 */
export async function fetchSongVersions(supabase: SupabaseClient, compositionId: string) {
  const { data } = await supabase
    .from('song_versions')
    .select('id, created_at, version_kind')
    .eq('composition_id', compositionId);
  return sortVersions(data);
}

/** The playlist's items that hold any of these versions: the song, in whichever version. */
export async function findSongItems(supabase: SupabaseClient, playlistId: string, versionIds: string[]) {
  return supabase.from('playlist_items').select('id').eq('playlist_id', playlistId).in('song_version_id', versionIds);
}

/** Adds the version after the last item. */
export async function appendPlaylistItem(supabase: SupabaseClient, playlistId: string, versionId: string) {
  const { data: last } = await supabase
    .from('playlist_items')
    .select('order_index')
    .eq('playlist_id', playlistId)
    .order('order_index', { ascending: false })
    .limit(1)
    .maybeSingle();

  return supabase
    .from('playlist_items')
    .insert({ playlist_id: playlistId, song_version_id: versionId, order_index: (last?.order_index ?? -1) + 1 });
}

export async function deletePlaylistItems(supabase: SupabaseClient, itemIds: string[]) {
  return supabase.from('playlist_items').delete().in('id', itemIds);
}

/** Gives the items of the playlist the order of `itemIds`. */
export async function reorderPlaylistItems(supabase: SupabaseClient, playlistId: string, itemIds: string[]) {
  const results = await Promise.all(
    itemIds.map((id, index) =>
      supabase.from('playlist_items').update({ order_index: index }).eq('id', id).eq('playlist_id', playlistId)
    )
  );
  return { error: results.find((result) => result.error)?.error ?? null };
}

/** The user's "My Favorites" playlist, made on the first favourite. */
export async function ensureFavoritesPlaylist(supabase: SupabaseClient, userId: string) {
  const id = await fetchFavoritesPlaylistId(supabase, userId);
  if (id) return { id, error: null };
  const { data, error } = await insertPlaylist(supabase, { ownerId: userId, title: FAVORITES_TITLE, isPublic: false });
  return { id: data?.id as string | undefined, error };
}
