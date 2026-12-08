import { z } from 'zod';
import { readSongDetails } from '../songDetails';
import { defineTool } from './tool';

export const getSong = defineTool({
  name: 'get_song',
  title: 'Get a song',
  description:
    'One song by its id: title, other titles, authors, categories, translations and its versions with key, capo, ' +
    'note and the songbooks they are printed in (without the lyrics of the versions), and the web link.',
  scope: 'songs:read',
  readOnly: true,
  inputSchema: z.object({ id: z.guid().describe('The id of the song (UUID), as in its web address.') }),
  run: ({ id }, { supabase }, { siteOrigin }) => readSongDetails(supabase, id, siteOrigin),
});
