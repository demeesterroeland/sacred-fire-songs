import { z } from 'zod';
import { reorderPlaylistItems } from '@/lib/playlists/mutations';
import { fetchPlaylistItems } from '@/lib/playlists/queries';
import { toolInvalidInput } from '../../errors';
import { defineTool } from '../tool';
import { ownPlaylist, owner, playlistId, playlistPage } from './shared';

/** Longer playlists are reordered in the app; one call never rewrites more rows than this. */
const MAX_SONGS = 500;

export const reorderPlaylist = defineTool({
  name: 'reorder_playlist',
  title: 'Reorder a playlist',
  description:
    'Puts one of my playlists in a new order. song_ids lists every song of the playlist exactly once, in the new ' +
    'order (read all pages of get_playlist first). Answers with the updated playlist.',
  scope: 'library:write',
  readOnly: false,
  inputSchema: z.object({
    playlist_id: playlistId,
    song_ids: z.array(z.guid()).min(1).max(MAX_SONGS).describe('Every song of the playlist, in the new order.'),
  }),
  async run({ playlist_id, song_ids }, caller, { siteOrigin }) {
    const me = owner(caller);
    const playlist = await ownPlaylist(me, playlist_id);
    const items = await fetchPlaylistItems(me.supabase, playlist.id, MAX_SONGS + 1, 0);
    const songOf = (item: (typeof items)[number]) => item.song_versions?.composition_id;

    const held = new Set(items.map(songOf).filter(Boolean));
    const given = new Set(song_ids);
    if (given.size !== song_ids.length || given.size !== held.size || !song_ids.every((id) => held.has(id))) {
      throw toolInvalidInput('song_ids must list every song of the playlist exactly once');
    }

    // Items whose song this session cannot see stay behind the others, in their old order.
    const ordered = [...song_ids.flatMap((id) => items.filter((item) => songOf(item) === id)), ...items.filter((item) => !songOf(item))];
    const { error } = await reorderPlaylistItems(me.supabase, playlist.id, ordered.map((item) => item.id));
    if (error) throw error;
    return playlistPage(me, playlist, siteOrigin);
  },
});
