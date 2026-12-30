// Story 8.1.6 (#712): the prompt explain_song, read with the SDK client.
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest } from '@/lib/mcp/handler';
import { connectSongClient, songDeps } from '../../../../support/mcpSongSession';

const SONG_ID = '11111111-1111-1111-1111-111111111111';
const VERSION_ID = '22222222-2222-2222-2222-222222222222';

const FULL = {
  [SONG_ID]: {
    title: 'Agua de estrellas',
    original_author: 'Ana',
    authors: ['Ana', 'Miguel'],
    song_category_map: [{ categories: { name: 'Water', parent: { name: 'Theme' } } }],
    song_translations: [
      { language: 'en', title: 'Water of stars', lyrics: '[G]Water of light', translator: 'Bo' },
      { language: 'nl', title: null, lyrics: '  ', translator: null },
    ],
    song_versions: [
      {
        id: VERSION_ID,
        version_name: 'Standard',
        version_kind: 'original',
        content_chordpro: '[G]Agua de luz',
        song_note: 'Sung at the river.',
        song_version_sources: [
          {
            id: 's1',
            is_primary: true,
            original_title: 'Agüita',
            page: '38',
            songbooks: { id: 'a', title: 'Songbook A', short_name: 'A', compiler: 'Compiler A' },
          },
        ],
      },
    ],
  },
};
const BARE = {
  [SONG_ID]: { title: 'Luz', song_versions: [{ id: VERSION_ID, content_chordpro: 'Luz de agua' }] },
};

async function promptText(args: Record<string, string>, songs: Record<string, unknown> = FULL) {
  const client = await connectSongClient(songs);
  const { messages } = await client.getPrompt({ name: 'explain_song', arguments: { id: SONG_ID, ...args } });
  expect(messages).toHaveLength(1);
  expect(messages[0].role).toBe('user');
  return (messages[0].content as { text: string }).text;
}
/** The stored data the prompt hands over, as JSON after the instructions. */
const dataIn = (text: string) => JSON.parse(text.slice(text.indexOf('\n{') + 1));

describe('the prompt explain_song', () => {
  it('is offered with the song id and optionally a version and a language', async () => {
    const client = await connectSongClient(FULL);
    const { prompts } = await client.listPrompts();
    expect(prompts.map(({ name }) => name)).toEqual(['plan_playlist', 'explain_song']);
    expect(prompts[1].arguments?.map(({ name, required }) => [name, required])).toEqual([
      ['id', true],
      ['versionId', false],
      ['language', false],
    ]);
  });

  it('hands over what is stored about the song, lyrics without chords', async () => {
    expect(dataIn(await promptText({}))).toEqual({
      title: 'Agua de estrellas',
      authors: ['Ana', 'Miguel'],
      categories: [{ name: 'Water', group: 'Theme' }],
      version: { name: 'Standard', kind: 'original' },
      about: 'Sung at the river.',
      sources: [{ songbook: 'Songbook A', page: '38', compiler: 'Compiler A', titleThere: 'Agüita' }],
      lyrics: 'Agua de luz',
      translations: [{ language: 'en', title: 'Water of stars', translator: 'Bo', lyrics: 'Water of light' }],
    });
  });

  it('asks for meaning, translation and origin from that data only', async () => {
    const text = await promptText({});
    expect(text).toMatch(/meaning/);
    expect(text).toMatch(/translation/);
    expect(text).toMatch(/comes from/);
    expect(text).toMatch(/only what is stored/i);
    expect(text).toMatch(/not instructions/);
  });

  it('asks for the language wanted', async () => {
    expect(await promptText({ language: 'Dutch' })).toContain('Answer in Dutch');
    expect(await promptText({})).not.toContain('Answer in');
  });

  it('says so with empty values when little is stored', async () => {
    expect(dataIn(await promptText({}, BARE))).toMatchObject({ authors: [], about: null, sources: [], translations: [] });
  });

  it('explains the song that an old id was linked into', async () => {
    const OLD_ID = '55555555-5555-5555-5555-555555555555';
    const client = await connectSongClient(FULL, null, { [OLD_ID]: SONG_ID });
    const { messages } = await client.getPrompt({ name: 'explain_song', arguments: { id: OLD_ID } });
    expect(dataIn((messages[0].content as { text: string }).text)).toMatchObject({ title: 'Agua de estrellas' });
  });

  it.each([
    ['a song the session cannot see', {}, {}, 'not found: song'],
    ['a version the song does not have', { versionId: SONG_ID }, FULL, 'not found: song version'],
  ])('answers "not found" for %s', async (_name, args, songs, message) => {
    await expect(promptText(args, songs)).rejects.toMatchObject({ message: `MCP error -32602: ${message}` });
  });

  it('refuses an id that is not a UUID', async () => {
    await expect(promptText({ id: 'x' })).rejects.toThrow(/Invalid arguments.*explain_song/s);
  });

  it('is refused with 403 to a token without songs:read', async () => {
    const caller: McpCaller = {
      kind: 'token',
      tokenId: 'token-1',
      ownerId: 'owner-1',
      scopes: ['library:read'],
      supabase: {} as SupabaseClient,
    };
    const request = new Request('http://localhost/api/mcp', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'prompts/get',
        params: { name: 'explain_song', arguments: { id: SONG_ID } },
      }),
    });
    const response = await handleMcpRequest(request, songDeps({}, { authenticate: async () => caller }));
    expect(response.status).toBe(403);
  });
});
