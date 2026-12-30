import { z } from 'zod';
import { songbookHref } from '@/lib/songbooks/songbookPage';
import { querySongbooks } from '@/lib/songbooks/songbookQueries';
import { webLink } from '../links';
import { pageInput, paginateList } from '../pagination';
import { defineTool } from './tool';

export const listSongbooks = defineTool({
  name: 'list_songbooks',
  title: 'List songbooks',
  description: 'The songbooks by title, with the number of songs in each. Use an id with get_songbook or search_songs.',
  scope: 'songs:read',
  readOnly: true,
  inputSchema: z.object({ ...pageInput }),
  async run(input, { supabase }, { siteOrigin }) {
    const page = await paginateList(input, () => querySongbooks(supabase));
    return {
      ...page,
      items: page.items.map((book) => ({ ...book, url: webLink(siteOrigin, songbookHref(book.id)) })),
    };
  },
});
