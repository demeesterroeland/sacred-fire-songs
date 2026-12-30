// Story 8.1.5 (#711): list_songbooks and get_songbook give the songbook pages to an assistant.
import { describe, expect, it } from 'vitest';
import { askTool, callTool, connectToCatalog, SITE } from '../../../../support/mcpSession';

const source = (id: string, page: string | null, songId: string, title: string, originalTitle: string | null = null) => ({
  id,
  page,
  original_title: originalTitle,
  is_primary: true,
  song_versions: {
    id: `${songId}-v1`,
    created_at: '2026-01-01',
    compositions: { id: songId, title, original_author: 'Ana', authors: ['Ana'], is_public: true },
  },
});

const RED = {
  id: 'red-book',
  title: 'The Red Book',
  short_name: 'Red',
  compiler: 'Rosa',
  community: 'River circle',
  year: 2020,
  languages: ['es'],
  attribution: 'Shared with permission',
  song_version_sources: [source('x2', '10', 's2', 'Fuego'), source('x1', '2', 's1', 'Agua', 'El agua')],
};
const BLUE = { id: 'blue-book', title: 'Blue Book', song_version_sources: [source('x3', null, 's1', 'Agua')] };
const EMPTY = { id: 'empty-book', title: 'Empty', song_version_sources: [] };

const connect = () => connectToCatalog({ tables: { songbooks: [RED, BLUE, EMPTY] } });

describe('list_songbooks', () => {
  it('lists the books with readable songs by title, with their web links', async () => {
    expect(await askTool(await connect(), 'list_songbooks')).toEqual({
      total: 2,
      nextCursor: null,
      items: [
        {
          id: 'blue-book',
          url: `${SITE}/songbooks/blue-book`,
          title: 'Blue Book',
          shortName: null,
          compiler: null,
          year: null,
          songCount: 1,
        },
        {
          id: 'red-book',
          url: `${SITE}/songbooks/red-book`,
          title: 'The Red Book',
          shortName: 'Red',
          compiler: 'Rosa',
          year: 2020,
          songCount: 2,
        },
      ],
    });
  });

  it('is paged', async () => {
    const page = await askTool<{ items: { id: string }[]; nextCursor: string }>(await connect(), 'list_songbooks', {
      limit: 1,
    });
    expect(page.items.map(({ id }) => id)).toEqual(['blue-book']);
    expect(page.nextCursor).toEqual(expect.any(String));
  });
});

describe('get_songbook', () => {
  it('gives the book with its songs in page order, each with a link to the printed version', async () => {
    expect(await askTool(await connect(), 'get_songbook', { id: 'red-book' })).toEqual({
      id: 'red-book',
      url: `${SITE}/songbooks/red-book`,
      title: 'The Red Book',
      shortName: 'Red',
      compiler: 'Rosa',
      community: 'River circle',
      year: 2020,
      languages: ['es'],
      attribution: 'Shared with permission',
      songCount: 2,
      songs: {
        total: 2,
        nextCursor: null,
        items: [
          {
            songId: 's1',
            versionId: 's1-v1',
            url: `${SITE}/songs/s1?version=s1-v1`,
            title: 'Agua',
            page: '2',
            originalTitle: 'El agua',
            authors: ['Ana'],
          },
          {
            songId: 's2',
            versionId: 's2-v1',
            url: `${SITE}/songs/s2?version=s2-v1`,
            title: 'Fuego',
            page: '10',
            originalTitle: null,
            authors: ['Ana'],
          },
        ],
      },
    });
  });

  it('pages the song index', async () => {
    const client = await connect();
    type Book = { songs: { items: { songId: string }[]; nextCursor: string | null } };
    const first = await askTool<Book>(client, 'get_songbook', { id: 'red-book', limit: 1 });
    const second = await askTool<Book>(client, 'get_songbook', { id: 'red-book', limit: 1, cursor: first.songs.nextCursor });
    expect([...first.songs.items, ...second.songs.items].map(({ songId }) => songId)).toEqual(['s1', 's2']);
    expect(second.songs.nextCursor).toBeNull();
  });

  it('answers "not found" for a book the caller cannot read', async () => {
    expect(await callTool(await connect(), 'get_songbook', { id: 'hidden-book' })).toEqual({
      isError: true,
      text: 'not found: songbook',
    });
  });
});
