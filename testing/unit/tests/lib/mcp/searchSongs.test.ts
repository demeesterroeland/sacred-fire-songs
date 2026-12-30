// Story 8.1.5 (#711): search_songs is the search of the song list, paged, with web links.
import { describe, expect, it } from 'vitest';
import { askTool, callTool, connectToCatalog, SITE } from '../../../../support/mcpSession';

const category = (name: string, slug: string, parent: string) => ({
  categories: { name, slug, parent: { name: parent, slug: parent.toLowerCase() } },
});
const SPANISH = category('Spanish', 'spanish', 'Languages');
const ENGLISH = category('English', 'english', 'Languages');
const QUECHUA = category('Quechua / Kichwa', 'quechua-kichwa', 'Languages');
const WATER = category('Water', 'water', 'Elements');

type SongExtra = {
  author?: string;
  chords?: boolean;
  melody?: boolean;
  categories?: object[];
  songbook?: string;
  lyrics?: string;
  isPublic?: boolean;
};

const song = (id: string, title: string, extra: SongExtra = {}) => ({
  id,
  title,
  original_author: extra.author ?? null,
  authors: null,
  aliases: [],
  is_public: extra.isPublic ?? true,
  owner_id: 'someone',
  has_chords: extra.chords ?? false,
  has_melody: extra.melody ?? false,
  created_at: `2026-01-01T00:00:00Z`,
  song_versions: [
    {
      id: `${id}-v1`,
      created_at: '2026-01-01',
      version_kind: 'original',
      key: 'Am',
      content_chordpro: extra.lyrics ?? 'la la',
      melody_notation: null,
      song_version_sources: extra.songbook
        ? [{ original_title: null, songbooks: { id: extra.songbook, title: extra.songbook, short_name: null } }]
        : [],
    },
  ],
  song_translations: [],
  song_category_map: extra.categories ?? [],
});

const SONGS = [
  song('s1', 'Agua de estrellas', { categories: [SPANISH, WATER], chords: true, author: 'Ana', songbook: 'red-book' }),
  song('s2', 'River song', { categories: [ENGLISH, WATER], lyrics: 'agua is water', melody: true }),
  song('s3', 'Madre Tierra', { categories: [SPANISH], lyrics: 'agua y tierra', author: 'Miguel', isPublic: false }),
  song('s4', 'Fire dance', { categories: [ENGLISH] }),
  song('s5', 'Yaku', { categories: [QUECHUA, WATER] }),
];

type Found = { total: number; nextCursor: string | null; items: { id: string; title: string }[] };

async function search(args: Record<string, unknown>, songs = SONGS) {
  const client = await connectToCatalog({ tables: { compositions: songs } });
  return askTool<Found>(client, 'search_songs', args);
}
const ids = async (args: Record<string, unknown>) => (await search(args)).items.map(({ id }) => id);

describe('search_songs', () => {
  it('finds by words, title matches first, with what the song list shows and the web link', async () => {
    const found = await search({ query: 'água' });
    expect(found.total).toBe(3);
    expect(found.nextCursor).toBeNull();
    expect(found.items.map(({ id }) => id)).toEqual(['s1', 's3', 's2']);
    expect(found.items[0]).toEqual({
      id: 's1',
      url: `${SITE}/songs/s1`,
      title: 'Agua de estrellas',
      authors: ['Ana'],
      languages: ['Spanish'],
      categories: ['water'],
      key: 'Am',
      hasChords: true,
      hasRecording: false,
      isPublic: true,
    });
    expect(found.items[1]).toMatchObject({ isPublic: false, matchedBy: 'content' });
  });

  it.each(['es', 'spanish', 'Spanish', 'español'])('keeps the songs of the language "%s"', async (language) => {
    expect(await ids({ query: 'agua', language })).toEqual(['s1', 's3']);
  });

  it('knows a language whose category has two names', async () => {
    expect(await ids({ language: 'qu' })).toEqual(['s5']);
  });

  it('finds nothing for a language no song has', async () => {
    expect(await search({ language: 'tlh' })).toEqual({ total: 0, items: [], nextCursor: null });
  });

  it.each([
    ['a category', { category: 'water' }, ['s1', 's2', 's5']],
    ['a category group', { category: 'elements' }, ['s1', 's2', 's5']],
    ['a songbook', { songbook: 'red-book' }, ['s1']],
    ['an artist, without accents or case', { artist: 'miguél' }, ['s3']],
    ['chords', { hasChords: true }, ['s1']],
    ['a recording', { hasRecording: true }, ['s2']],
    ['several filters together', { category: 'water', language: 'en', hasRecording: true }, ['s2']],
  ])('filters on %s', async (_name, args, expected) => {
    expect(await ids(args)).toEqual(expected);
  });

  const many = Array.from({ length: 120 }, (_, n) => song(`id-${1000 + n}`, `Song ${1000 + n}`));

  it('never gives more than 50 songs, and a cursor to go on', async () => {
    const first = await search({ limit: 10_000 }, many);
    expect(first.total).toBe(120);
    expect(first.items).toHaveLength(50);
    const second = await search({ limit: 10_000, cursor: first.nextCursor }, many);
    const third = await search({ limit: 10_000, cursor: second.nextCursor }, many);
    expect(third.nextCursor).toBeNull();
    const all = [...first.items, ...second.items, ...third.items].map(({ id }) => id);
    expect(all).toEqual(many.map(({ id }) => id));
  });

  it('refuses a cursor it did not make', async () => {
    const client = await connectToCatalog({ tables: { compositions: SONGS } });
    expect(await callTool(client, 'search_songs', { cursor: 'nonsense' })).toEqual({
      isError: true,
      text: 'invalid input: unknown cursor, start again without one',
    });
  });
});
