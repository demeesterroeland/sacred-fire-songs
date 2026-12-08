import { z } from 'zod';
import { fetchPlaylists } from '@/lib/playlists/queries';
import { pageInput, paginate } from '../../pagination';
import { defineTool } from '../tool';
import { offsetPage, owner, playlistSummary } from './shared';

export const listPlaylists = defineTool({
  name: 'list_playlists',
  title: 'List playlists',
  description:
    'My playlists and those shared with me (public playlists of other members, read-only), newest first. ' +
    'Favourite songs are in list_favorites.',
  scope: 'library:read',
  readOnly: true,
  inputSchema: z.object({
    filter: z.enum(['all', 'mine', 'shared']).optional().describe('all (default), mine, or shared with me.'),
    ...pageInput,
  }),
  async run({ filter = 'all', ...page }, caller, { siteOrigin }) {
    const { supabase, ownerId } = owner(caller);
    const { items, nextCursor } = await paginate(
      page,
      offsetPage((count, offset) => fetchPlaylists(supabase, ownerId, filter, count, offset))
    );
    return {
      items: items.map((row) => ({ ...playlistSummary(row, ownerId, siteOrigin), song_count: row.playlist_items[0]?.count ?? 0 })),
      nextCursor,
    };
  },
});
