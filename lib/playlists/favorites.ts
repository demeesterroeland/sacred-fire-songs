import type { SupabaseClient } from '@supabase/supabase-js';

/** Title of the smart playlist that holds a member's favourites (one per member). */
export const FAVORITES_TITLE = 'My Favorites';

/**
 * The id of the signed-in user's own "My Favorites" playlist, or null.
 *
 * Always filter on the owner: an admin or curator can read every member's playlists, so a title-only lookup sees several
 * rows, `.maybeSingle()` answers with an error and no data, and the hearts, the list and the counts come back empty.
 * Ordered and limited, so a stray duplicate of the user's own cannot cause the same error.
 */
export async function fetchFavoritesPlaylistId(supabase: SupabaseClient, userId: string): Promise<string | null> {
  const { data } = await supabase
    .from('playlists')
    .select('id')
    .eq('owner_id', userId)
    .eq('title', FAVORITES_TITLE)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();
  return data?.id ?? null;
}

/** The ids of the songs in the user's own "My Favorites" playlist: the filled hearts. */
export async function fetchFavoriteSongIds(supabase: SupabaseClient, userId: string): Promise<Set<string>> {
  const playlistId = await fetchFavoritesPlaylistId(supabase, userId);
  if (!playlistId) return new Set();
  const { data: items } = await supabase
    .from('playlist_items')
    .select('song_versions(composition_id)')
    .eq('playlist_id', playlistId);
  return new Set<string>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (items ?? []).map((item: any) => item.song_versions?.composition_id).filter(Boolean)
  );
}
