// Story 8.1.5 (#711): list_categories gives the taxonomy an assistant can filter search_songs with.
import { describe, expect, it } from 'vitest';
import { askTool, connectToCatalog } from '../../../../support/mcpSession';

const category = (id: string, name: string, parent_id: string | null = null, slug = name.toLowerCase()) => ({
  id,
  name,
  slug,
  emoji: null,
  icon_name: null,
  parent_id,
});

describe('list_categories', () => {
  it('gives the tree, with the number of readable songs per language and without the artists', async () => {
    const client = await connectToCatalog({
      tables: {
        categories: [
          category('l', 'Languages'),
          category('a', 'Artists'),
          category('e', 'Elements'),
          category('w', 'Water', 'e'),
          category('f', 'Fire', 'e'),
          category('es', 'Spanish', 'l'),
          category('en', 'English', 'l'),
          category('x', 'Ana', 'a', 'artist-ana'),
        ],
      },
      functions: {
        fn_search_filter_counts: [
          { kind: 'language', value: 'spanish', label: 'Spanish', song_count: 4 },
          { kind: 'songbook', value: 'english', label: 'A book', song_count: 9 },
        ],
      },
    });

    expect(await askTool(client, 'list_categories')).toEqual({
      categories: [
        { slug: 'elements', name: 'Elements', children: [{ slug: 'fire', name: 'Fire' }, { slug: 'water', name: 'Water' }] },
        {
          slug: 'languages',
          name: 'Languages',
          children: [
            { slug: 'english', name: 'English', songCount: 0 },
            { slug: 'spanish', name: 'Spanish', songCount: 4 },
          ],
        },
      ],
    });
  });

  it('reads every category, also past the rows one request gives', async () => {
    const children = Array.from({ length: 1_200 }, (_, n) => category(`c${n}`, `Tag ${1000 + n}`, 't', `tag-${n}`));
    const client = await connectToCatalog({ tables: { categories: [category('t', 'Themes'), ...children] } });
    const { categories } = await askTool<{ categories: { children: unknown[] }[] }>(client, 'list_categories');
    expect(categories[0].children).toHaveLength(1_200);
  });
});
