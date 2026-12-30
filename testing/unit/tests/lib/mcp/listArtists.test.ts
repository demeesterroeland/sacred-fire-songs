// Story 8.1.5 (#711): list_artists gives the artist index to an assistant.
import { describe, expect, it } from 'vitest';
import { askTool, connectToCatalog, SITE } from '../../../../support/mcpSession';

const song = (n: number, title: string, authors: string[] | null, original_author: string | null = null) => ({
  id: `id-${String(n).padStart(5, '0')}`,
  title,
  authors,
  original_author,
});

type Artists = { total: number; nextCursor: string | null; items: { name: string; songCount: number }[] };

const SONGS = [
  song(1, 'Agua', ['Ana', 'Miguel']),
  song(2, 'Fuego', null, 'ana'),
  song(3, 'Tierra', null),
];

describe('list_artists', () => {
  it('gives every author with the songs the caller can read and the link to them', async () => {
    const client = await connectToCatalog({ tables: { compositions: SONGS } });
    expect(await askTool(client, 'list_artists')).toEqual({
      total: 3,
      nextCursor: null,
      items: [
        { name: 'Ana', songCount: 2, songTitles: ['Agua', 'Fuego'], url: `${SITE}/songs?artist=Ana` },
        { name: 'Miguel', songCount: 1, songTitles: ['Agua'], url: `${SITE}/songs?artist=Miguel` },
        { name: 'No Artist', songCount: 1, songTitles: ['Tierra'], url: `${SITE}/songs?artist=No%20Artist` },
      ],
    });
  });

  it('narrows to the names that contain the query, without accents or case', async () => {
    const client = await connectToCatalog({ tables: { compositions: SONGS } });
    const { items } = await askTool<Artists>(client, 'list_artists', { query: 'MÍG' });
    expect(items.map(({ name }) => name)).toEqual(['Miguel']);
  });

  it('is paged and counts songs past the rows one request gives', async () => {
    const many = Array.from({ length: 1_100 }, (_, n) => song(n, `Song ${n}`, [`Author ${String(n % 60).padStart(2, '0')}`]));
    const client = await connectToCatalog({ tables: { compositions: many } });
    const first = await askTool<Artists>(client, 'list_artists', { limit: 10_000 });
    expect(first.total).toBe(60);
    expect(first.items).toHaveLength(50);
    const second = await askTool<Artists>(client, 'list_artists', { cursor: first.nextCursor, limit: 50 });
    expect(second.items).toHaveLength(10);
    expect([...first.items, ...second.items].reduce((sum, { songCount }) => sum + songCount, 0)).toBe(1_100);
  });
});
