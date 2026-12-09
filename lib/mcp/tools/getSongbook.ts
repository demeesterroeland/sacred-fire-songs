import { z } from 'zod';
import { songbookHref, songbookSongHref } from '@/lib/songbooks/songbookPage';
import { querySongbook } from '@/lib/songbooks/songbookQueries';
import { songAuthorNames } from '@/lib/songs/authors';
import { toolNotFound } from '../errors';
import { webLink } from '../links';
import { pageInput, paginateList } from '../pagination';
import { defineTool } from './tool';

export const getSongbook = defineTool({
  name: 'get_songbook',
  title: 'Get a songbook',
  description: 'One songbook by its id, with its song index in page order, paged.',
  scope: 'songs:read',
  readOnly: true,
  inputSchema: z.object({
    id: z.string().min(1).max(200).describe('The id of the songbook, from list_songbooks.'),
    ...pageInput,
  }),
  async run({ id, ...page }, { supabase }, { siteOrigin }) {
    const book = await querySongbook(supabase, id);
    if (!book) throw toolNotFound('songbook');
    const { entries, ...about } = book;
    const songs = await paginateList(page, async () => entries);
    return {
      ...about,
      url: webLink(siteOrigin, songbookHref(book.id)),
      songs: {
        ...songs,
        items: songs.items.map((entry) => ({
          songId: entry.songId,
          versionId: entry.versionId,
          url: webLink(siteOrigin, songbookSongHref(entry)),
          title: entry.title,
          page: entry.page,
          originalTitle: entry.originalTitle,
          authors: songAuthorNames({ authors: entry.authors, originalAuthor: entry.originalAuthor }),
        })),
      },
    };
  },
});
