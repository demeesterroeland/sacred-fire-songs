import { z } from 'zod';
import { fetchFavoritesPlaylistId } from '@/lib/playlists/favorites';
import {
  appendPlaylistItem,
  deletePlaylistItems,
  findSongItems,
  insertFavoritesPlaylist,
} from '@/lib/playlists/mutations';
import { defineTool } from '../tool';
import { ownPlaylist, owner, playlistPage, songVersions } from './shared';

export const setFavorite = defineTool({
  name: 'set_favorite',
  title: 'Mark or unmark a favourite',
  description: 'Marks a song as one of my favourites, or takes that mark away. Answers with "My Favorites".',
  scope: 'library:write',
  readOnly: false,
  inputSchema: z.object({
    song_id: z.guid().describe('The id of the song (not of a version).'),
    favorite: z.boolean().describe('true: make it a favourite; false: no longer.'),
  }),
  async run({ song_id, favorite }, caller, { siteOrigin }) {
    const me = owner(caller);
    const [versionIds] = await songVersions(me, [song_id]);

    let id = await fetchFavoritesPlaylistId(me.supabase, me.ownerId);
    if (!id) {
      if (!favorite) return { favorite, playlist: null, items: [], nextCursor: null };
      const { data: created, error } = await insertFavoritesPlaylist(me.supabase, me.ownerId);
      if (error) throw error;
      id = created!.id as string;
    }

    const { data: held, error: readError } = await findSongItems(me.supabase, id, versionIds);
    if (readError) throw readError;
    if (favorite && !held?.length) {
      const { error } = await appendPlaylistItem(me.supabase, id, versionIds[0]);
      if (error) throw error;
    } else if (!favorite && held?.length) {
      const { error } = await deletePlaylistItems(me.supabase, held.map((item) => item.id));
      if (error) throw error;
    }
    return { favorite, ...(await playlistPage(me, await ownPlaylist(me, id), siteOrigin)) };
  },
});
