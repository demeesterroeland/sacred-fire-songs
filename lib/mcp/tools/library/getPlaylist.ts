import { z } from 'zod';
import { pageInput } from '../../pagination';
import { defineTool } from '../tool';
import { owner, playlistId, playlistPage, visiblePlaylist } from './shared';

export const getPlaylist = defineTool({
  name: 'get_playlist',
  title: 'Get a playlist',
  description: 'One playlist (my own, or a public one) with its songs in order, a page at a time.',
  scope: 'library:read',
  readOnly: true,
  inputSchema: z.object({ playlist_id: playlistId, ...pageInput }),
  async run({ playlist_id, ...page }, caller, { siteOrigin }) {
    const me = owner(caller);
    return playlistPage(me, await visiblePlaylist(me, playlist_id), siteOrigin, page);
  },
});
