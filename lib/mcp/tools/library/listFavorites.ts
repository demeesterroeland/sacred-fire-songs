import { z } from 'zod';
import { fetchFavoritesPlaylistId } from '@/lib/playlists/favorites';
import { fetchPlaylistItems } from '@/lib/playlists/queries';
import { pageInput, paginate } from '../../pagination';
import { defineTool } from '../tool';
import { offsetPage, owner, playlistLink, songEntry } from './shared';

export const listFavorites = defineTool({
  name: 'list_favorites',
  title: 'List favourites',
  description: 'My favourite songs, in the order of "My Favorites", a page at a time.',
  scope: 'library:read',
  readOnly: true,
  inputSchema: z.object({ ...pageInput }),
  async run(input, caller, { siteOrigin }) {
    const { supabase, ownerId } = owner(caller);
    const id = await fetchFavoritesPlaylistId(supabase, ownerId);
    if (!id) return { items: [], nextCursor: null, url: null };
    const { items, nextCursor } = await paginate(
      input,
      offsetPage((count, offset) => fetchPlaylistItems(supabase, id, count, offset))
    );
    return { items: items.map(songEntry), nextCursor, url: playlistLink(siteOrigin, id) };
  },
});
