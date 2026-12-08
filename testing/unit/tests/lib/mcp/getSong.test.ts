// Stories 8.1.4 (#710) and 8.1.5 (#711): get_song through the endpoint with the SDK client.
import { describe, expect, it } from 'vitest';
import { askTool, callTool, connectToCatalog, SITE } from '../../../../support/mcpSession';

const SONG_ID = '11111111-1111-1111-1111-111111111111';
const version = (id: string, kind: string, created_at: string, extra: Record<string, unknown> = {}) => ({
  id,
  version_name: `Version ${id}`,
  version_kind: kind,
  created_at,
  content_chordpro: '[G]secret lyrics',
  key: 'G',
  capo: 2,
  tuning: 'Standard',
  beats: null,
  song_note: null,
  song_version_sources: [],
  ...extra,
});
const ROW = {
  id: SONG_ID,
  title: 'Agua de estrellas',
  aliases: ['Estrellas', ' '],
  original_author: 'Ana',
  authors: ['Ana', 'Miguel'],
  owner_id: 'owner-of-the-song',
  is_public: true,
  song_versions: [
    version('v2', 'translation', '2026-01-01'),
    version('v1', 'original', '2026-02-01', {
      beats: '8',
      song_note: ' Received at the river. ',
      song_version_sources: [
        {
          id: 's2',
          is_primary: false,
          original_title: 'Agua de estrellas',
          page: null,
          songbooks: { id: 'book-b', title: 'Book B', short_name: 'B', compiler: null },
        },
        {
          id: 's1',
          is_primary: true,
          original_title: 'El agua',
          page: 'p. 38',
          songbooks: { id: 'book-a', title: 'Book A', short_name: 'A', compiler: 'Rosa' },
        },
      ],
    }),
  ],
  song_translations: [
    { id: 't1', language: 'nl', title: 'Sterrenwater', lyrics: 'Water van de sterren', translator: 'Jan' },
    { id: 't2', language: 'en', title: 'Star water', lyrics: '  ', translator: null },
  ],
  song_category_map: [{ categories: { name: 'Water', slug: 'water', parent: { name: 'Theme', slug: 'theme' } } }],
};

const catalog = (...songs: Record<string, unknown>[]) => ({ tables: { compositions: songs } });

describe('get_song', () => {
  it('gives everything the song page shows about the song, without the lyrics of its versions', async () => {
    const client = await connectToCatalog(catalog(ROW));
    expect(await askTool(client, 'get_song', { id: SONG_ID })).toEqual({
      id: SONG_ID,
      url: `${SITE}/songs/${SONG_ID}`,
      title: 'Agua de estrellas',
      aliases: ['Estrellas'],
      authors: ['Ana', 'Miguel'],
      categories: [{ name: 'Water', slug: 'water', group: 'Theme' }],
      translations: [
        { language: 'nl', title: 'Sterrenwater', translator: 'Jan', lyrics: 'Water van de sterren' },
        { language: 'en', title: 'Star water', translator: null, lyrics: null },
      ],
      versions: [
        {
          id: 'v1',
          name: 'Version v1',
          kind: 'original',
          key: 'G',
          capo: 2,
          tuning: 'Standard',
          beats: '8',
          note: 'Received at the river.',
          sources: [
            { songbookId: 'book-a', songbook: 'Book A', page: '38', originalTitle: 'El agua', compiler: 'Rosa' },
            { songbookId: 'book-b', songbook: 'Book B', page: null, originalTitle: null, compiler: null },
          ],
        },
        {
          id: 'v2',
          name: 'Version v2',
          kind: 'translation',
          key: 'G',
          capo: 2,
          tuning: 'Standard',
          beats: null,
          note: null,
          sources: [],
        },
      ],
    });
  });

  it('links to the host the client asked when the server has no site address', async () => {
    const client = await connectToCatalog(catalog(ROW), null);
    expect(await askTool(client, 'get_song', { id: SONG_ID })).toMatchObject({
      url: `http://localhost/songs/${SONG_ID}`,
    });
  });

  const OLD_ID = '22222222-2222-2222-2222-222222222222';

  it('gives the song an old id was linked into, with its own id and link', async () => {
    const client = await connectToCatalog({
      tables: { compositions: [ROW], composition_redirects: [{ old_id: OLD_ID, new_id: SONG_ID }] },
    });
    expect(await askTool(client, 'get_song', { id: OLD_ID })).toMatchObject({
      id: SONG_ID,
      url: `${SITE}/songs/${SONG_ID}`,
      title: 'Agua de estrellas',
      redirectedFrom: OLD_ID,
    });
  });

  it('answers "not found" for an old id of a song the session cannot see', async () => {
    const client = await connectToCatalog({
      tables: { composition_redirects: [{ old_id: OLD_ID, new_id: SONG_ID }] },
    });
    expect(await callTool(client, 'get_song', { id: OLD_ID })).toEqual({ isError: true, text: 'not found: song' });
  });

  it('answers "not found" for a song the session cannot see', async () => {
    const client = await connectToCatalog(catalog());
    expect(await callTool(client, 'get_song', { id: SONG_ID })).toEqual({ isError: true, text: 'not found: song' });
  });

  it('refuses an id that is not a UUID', async () => {
    const client = await connectToCatalog(catalog());
    const { isError, text } = await callTool(client, 'get_song', { id: '1 or 1=1' });
    expect(isError).toBe(true);
    expect(text).toContain('Input validation error');
  });
});
