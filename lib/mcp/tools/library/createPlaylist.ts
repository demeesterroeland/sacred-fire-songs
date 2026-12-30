import { z } from 'zod';
import { insertPlaylist } from '@/lib/playlists/mutations';
import { isSmartPlaylist } from '@/lib/playlists/smartPlaylists';
import { playlistDescription, playlistTitle } from '@/lib/validation/schemas';
import { toolInvalidInput } from '../../errors';
import { defineTool } from '../tool';
import { owner, playlistPage, visiblePlaylist } from './shared';

export const createPlaylist = defineTool({
  name: 'create_playlist',
  title: 'Create a playlist',
  description: 'A new, empty playlist of mine. Private unless visibility is "public" (then everyone can read it).',
  scope: 'library:write',
  readOnly: false,
  inputSchema: z.object({
    name: playlistTitle,
    description: playlistDescription,
    visibility: z.enum(['private', 'public']).optional().describe('private (default) or public.'),
  }),
  async run({ name, description, visibility = 'private' }, caller, { siteOrigin }) {
    const me = owner(caller);
    // "My Favorites" and the like are lists the app makes and finds by name.
    if (isSmartPlaylist(name)) throw toolInvalidInput('this name is used by the app itself');
    const { data, error } = await insertPlaylist(me.supabase, {
      ownerId: me.ownerId,
      title: name,
      isPublic: visibility === 'public',
      description: description?.trim() || null,
    });
    if (error) throw error;
    return playlistPage(me, await visiblePlaylist(me, data!.id), siteOrigin);
  },
});
