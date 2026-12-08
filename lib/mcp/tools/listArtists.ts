import { z } from 'zod';
import { aggregateArtists, type ArtistRow } from '@/lib/songs/artistIndex';
import { authorFilterHref } from '@/lib/songs/authors';
import { foldForSearch } from '@/lib/songs/search';
import { fetchAllRows } from '../allRows';
import { webLink } from '../links';
import { pageInput, paginateList } from '../pagination';
import { defineTool } from './tool';

export const listArtists = defineTool({
  name: 'list_artists',
  title: 'List artists',
  description: 'The authors of the songs by name, with their number of songs and a few titles. Paged.',
  scope: 'songs:read',
  readOnly: true,
  inputSchema: z.object({
    query: z.string().trim().max(200).optional().describe('Only names that contain this text.'),
    ...pageInput,
  }),
  async run(input, { supabase }, { siteOrigin }) {
    const query = foldForSearch(input.query);
    const page = await paginateList(input, async () => {
      const rows = await fetchAllRows<ArtistRow>((from, to) =>
        supabase.from('compositions').select('title, original_author, authors').order('id').range(from, to)
      );
      return aggregateArtists(rows).filter(({ name }) => foldForSearch(name).includes(query));
    });
    return {
      ...page,
      items: page.items.map((artist) => ({ ...artist, url: webLink(siteOrigin, authorFilterHref(artist.name)) })),
    };
  },
});
