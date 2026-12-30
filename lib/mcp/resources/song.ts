import { z } from 'zod';
import { toolNotFound } from '../errors';
import { readSongDetails } from '../songDetails';
import type { McpResource } from './resource';

export const songResource: McpResource = {
  name: 'song',
  title: 'Song',
  description: 'One song by its id, as get_song answers it.',
  scope: 'songs:read',
  uriTemplate: 'sfs://songs/{id}',
  mimeType: 'application/json',
  async read(variables, { supabase }, { siteOrigin }) {
    const id = z.guid().safeParse(variables.id);
    if (!id.success) throw toolNotFound('song');
    return JSON.stringify(await readSongDetails(supabase, id.data, siteOrigin));
  },
};
