import { z } from 'zod';
import { songAuthorNames } from '@/lib/songs/authors';
import { recentViewsQuery } from '@/lib/songs/recentViews';
import { webLink } from '../../links';
import { pageInput, paginate } from '../../pagination';
import { defineTool } from '../tool';
import { offsetPage, owner } from './shared';

type ViewRow = {
  viewed_at: string;
  compositions: { id: string; title: string; original_author: string | null; authors: string[] | null } | null;
};

export const recentlyViewed = defineTool({
  name: 'recently_viewed',
  title: 'Recently viewed songs',
  description: 'The songs I opened in the app, newest first, a page at a time.',
  scope: 'library:read',
  readOnly: true,
  inputSchema: z.object({ ...pageInput }),
  async run(input, caller, { siteOrigin }) {
    const { supabase, ownerId } = owner(caller);
    const { items, nextCursor } = await paginate(
      input,
      offsetPage(async (count, offset) => {
        const { data, error } = await recentViewsQuery(supabase, ownerId, count, offset);
        if (error) throw error;
        return (data ?? []) as unknown as ViewRow[];
      })
    );
    return {
      items: items.flatMap(({ viewed_at, compositions: song }) =>
        song
          ? [
              {
                song_id: song.id,
                title: song.title,
                authors: songAuthorNames({ authors: song.authors, originalAuthor: song.original_author }),
                viewed_at,
                url: webLink(siteOrigin, `/songs/${song.id}`),
              },
            ]
          : []
      ),
      nextCursor,
    };
  },
});
