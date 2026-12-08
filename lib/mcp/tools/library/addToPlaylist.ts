import { z } from 'zod';
import { appendPlaylistItem, findSongItems } from '@/lib/playlists/mutations';
import { defineTool } from '../tool';
import { ownPlaylist, owner, playlistId, playlistPage, songIds, songVersions } from './shared';

export const addToPlaylist = defineTool({
  name: 'add_to_playlist',
  title: 'Add songs to a playlist',
  description:
    'Adds songs to the end of one of my playlists, in the order given. A song that is already in it is left where it ' +
    'is. Answers with the updated playlist.',
  scope: 'library:write',
  readOnly: false,
  inputSchema: z.object({ playlist_id: playlistId, song_ids: songIds }),
  async run({ playlist_id, song_ids }, caller, { siteOrigin }) {
    const me = owner(caller);
    const playlist = await ownPlaylist(me, playlist_id);
    // One after the other: each add goes after the one before.
    for (const versionIds of await songVersions(me, song_ids)) {
      const { data: held, error: readError } = await findSongItems(me.supabase, playlist.id, versionIds);
      if (readError) throw readError;
      if (held?.length) continue;
      const { error } = await appendPlaylistItem(me.supabase, playlist.id, versionIds[0]);
      if (error) throw error;
    }
    return playlistPage(me, playlist, siteOrigin);
  },
});
