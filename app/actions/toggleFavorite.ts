'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { uuid, safeParse } from '@/lib/validation/schemas';
import {
    appendPlaylistItem,
    deletePlaylistItems,
    fetchSongVersions,
    findSongItems,
    insertFavoritesPlaylist,
} from '@/lib/playlists/mutations';
import { fetchFavoritesPlaylistId } from '@/lib/playlists/favorites';

export async function toggleFavorite(
    compositionId: string
): Promise<{ success: true; isFavorite: boolean } | { error: string }> {
    const parsed = safeParse(uuid, compositionId);
    if ('error' in parsed) return { error: 'Invalid composition ID' };

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'Not authenticated' };
    }

    // All versions of the song; a new favourite is its default (first) version (lib/songs/versionOrder.ts, #509).
    const versions = await fetchSongVersions(supabase, parsed.data);
    const version = versions[0];

    if (!version) {
        return { error: 'Song version not found' };
    }

    // Find or create "My Favorites" playlist
    let playlistId = await fetchFavoritesPlaylistId(supabase, user.id);

    if (!playlistId) {
        const { data: created, error: createError } = await insertFavoritesPlaylist(supabase, user.id);
        if (createError) return { error: createError.message };
        playlistId = created!.id as string;
    }

    // In favorites in any version (the filled heart, `fetchFavoriteSongIds`): take every one out
    const { data: held } = await findSongItems(supabase, playlistId, versions.map((v) => v.id));
    const isFavorite = !held?.length;

    if (isFavorite) {
        await appendPlaylistItem(supabase, playlistId, version.id);
    } else {
        await deletePlaylistItems(supabase, held!.map((item) => item.id));
    }

    revalidatePath('/songs');
    revalidatePath('/');
    return { success: true, isFavorite };
}
