import { z } from 'zod';
import { LANGUAGES_PARENT_SLUG, type SearchFilterCountRow } from '@/lib/songs/browseFilters';
import { buildCategoryTree, CATEGORY_SELECT, type CategoryRecord } from '@/lib/taxonomy/categoryTree';
import { fetchAllRows } from '../allRows';
import { defineTool } from './tool';

/** Its categories are the authors of the songs; `list_artists` gives them, paged. */
const ARTISTS_SLUG = 'artists';

export const listCategories = defineTool({
  name: 'list_categories',
  title: 'List categories',
  description:
    'The categories of the songbook as a tree (themes, elements, languages, occasions …). Use a slug as the ' +
    '"category" or "language" of search_songs. Languages carry the number of songs. Authors are in list_artists.',
  scope: 'songs:read',
  readOnly: true,
  inputSchema: z.object({}),
  async run(_input, { supabase }) {
    const [categories, counts] = await Promise.all([
      fetchAllRows<CategoryRecord>((from, to) =>
        supabase.from('categories').select(CATEGORY_SELECT).order('name').order('id').range(from, to)
      ),
      // Counts what the caller can read: the function runs with their row-level security.
      supabase.rpc('fn_search_filter_counts'),
    ]);
    if (counts.error) throw counts.error;
    const languageCounts = new Map(
      ((counts.data ?? []) as SearchFilterCountRow[])
        .filter((row) => row.kind === 'language')
        .map((row) => [row.value, Number(row.song_count)])
    );

    return {
      categories: buildCategoryTree(categories)
        .filter((group) => group.slug !== ARTISTS_SLUG)
        .map((group) => ({
          slug: group.slug,
          name: group.name,
          children: group.children.map(({ slug, name }) => ({
            slug,
            name,
            ...(group.slug === LANGUAGES_PARENT_SLUG ? { songCount: languageCounts.get(slug) ?? 0 } : {}),
          })),
        })),
    };
  },
});
