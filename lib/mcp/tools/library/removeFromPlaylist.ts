import { z } from 'zod';
import { deletePlaylistItems, findSongItems } from '@/lib/playlists/mutations';
import { defineTool } from '../tool';
import { ownPlaylist, owner, playlistId, playlistPage, songIds, songVersions } from './shared';

export const removeFromPlaylist = defineTool({
  name: 'remove_from_playlist',
  title: 'Remove songs from a playlist',
  description: 'Takes songs out of one of my playlists. The songs themselves stay. Answers with the updated playlist.',
  scope: 'library:write',
  readOnly: false,
  inputSchema: z.object({ playlist_id: playlistId, song_ids: songIds }),
  async run({ playlist_id, song_ids }, caller, { siteOrigin }) {
    const me = owner(caller);
    const playlist = await ownPlaylist(me, playlist_id);
    const versionIds = (await songVersions(me, song_ids)).flat();
    const { data: held, error: readError } = await findSongItems(me.supabase, playlist.id, versionIds);
    if (readError) throw readError;
    if (held?.length) {
      const { error } = await deletePlaylistItems(me.supabase, held.map((item) => item.id));
      if (error) throw error;
    }
    return playlistPage(me, playlist, siteOrigin);
  },
});
