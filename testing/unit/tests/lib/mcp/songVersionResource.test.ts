// Story 8.1.6 (#712): the resource sfs://songs/{id}/versions/{versionId}, read with the SDK client.
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest } from '@/lib/mcp/handler';
import { MCP_RESOURCES } from '@/lib/mcp/resources';
import { connectSongClient, songDeps } from '../../../../support/mcpSongSession';

const SONG_ID = '11111111-1111-1111-1111-111111111111';
const VERSION_ID = '22222222-2222-2222-2222-222222222222';
const URI = `sfs://songs/${SONG_ID}/versions/${VERSION_ID}`;

const songs = (version: Record<string, unknown> = {}) => ({
  [SONG_ID]: {
    title: 'Agua de estrellas',
    song_versions: [{ id: VERSION_ID, content_chordpro: 'G     C\nAgua de luz', key: 'G', capo: 2, ...version }],
  },
});

const read = async (uri: string, rows: Record<string, unknown> = songs()) =>
  (await connectSongClient(rows)).readResource({ uri });

describe('the song version resource', () => {
  it('is offered as a template and lists no songs (no bulk export)', async () => {
    const client = await connectSongClient(songs());
    expect((await client.listResourceTemplates()).resourceTemplates).toMatchObject([
      { name: 'song' },
      { uriTemplate: 'sfs://songs/{id}/versions/{versionId}', mimeType: 'text/plain' },
    ]);
    expect((await client.listResources()).resources).toEqual([]);
  });

  it('gives the version as ChordPro that names its title, key and capo', async () => {
    expect((await read(URI)).contents).toEqual([
      { uri: URI, mimeType: 'text/plain', text: '{title: Agua de estrellas}\n{key: G}\n{capo: 2}\n[G]Agua d[C]e luz' },
    ]);
  });

  it('keeps the directives the song has itself, and adds none without a value', async () => {
    const rows = songs({ content_chordpro: '{t: Agua}\n{k: A}\n[A]luz', key: null, capo: 0 });
    expect((await read(URI, rows)).contents[0]).toMatchObject({ text: '{t: Agua}\n{k: A}\n[A]luz' });
  });

  it('reads the version of the song that an old id was linked into', async () => {
    const OLD_ID = '55555555-5555-5555-5555-555555555555';
    const uri = `sfs://songs/${OLD_ID}/versions/${VERSION_ID}`;
    const client = await connectSongClient(songs(), null, { [OLD_ID]: SONG_ID });
    expect((await client.readResource({ uri })).contents).toEqual([
      { uri, mimeType: 'text/plain', text: '{title: Agua de estrellas}\n{key: G}\n{capo: 2}\n[G]Agua d[C]e luz' },
    ]);
  });

  it.each([
    ['a song the session cannot see', URI, {}, 'not found: song'],
    ['a version the song does not have', `sfs://songs/${SONG_ID}/versions/${SONG_ID}`, songs(), 'not found: song version'],
    ['an id that is not a UUID', `sfs://songs/1/versions/${VERSION_ID}`, songs(), 'not found: song version'],
  ])('answers "not found" for %s', async (_name, uri, rows, message) => {
    // The whole text a client shows: the error code once, then the reason.
    await expect(read(uri, rows)).rejects.toMatchObject({ message: `MCP error -32602: ${message}` });
  });

  it('hides the message of an unexpected error and logs its name and code only', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const supabase = {
      from: () => {
        throw Object.assign(new TypeError('JWT eyJhbGciOi.sig'), { code: 'PGRST301' });
      },
    } as unknown as SupabaseClient;
    const caller: McpCaller = { kind: 'anonymous', clientIp: 'unknown', supabase };
    try {
      const response = await handleMcpRequest(
        rawRead(URI),
        songDeps({}, { authenticate: async () => caller })
      );
      const body = await response.text();
      expect(body).toContain('internal error');
      expect(body).not.toContain('eyJ');
      expect(log.mock.calls).toEqual([['[mcp] resource failed', 'song-version', 'TypeError', 'PGRST301']]);
    } finally {
      log.mockRestore();
    }
  });

  it('is refused with 403 to a token without songs:read', async () => {
    const caller: McpCaller = {
      kind: 'token',
      tokenId: 'token-1',
      ownerId: 'owner-1',
      scopes: ['library:read'],
      supabase: {} as SupabaseClient,
    };
    const response = await handleMcpRequest(rawRead(URI), songDeps({}, { authenticate: async () => caller }));
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: { data: { code: 'insufficient_scope' } } });
  });

  it('is registered', () => {
    expect(MCP_RESOURCES.map(({ name }) => name)).toContain('song-version');
  });
});

function rawRead(uri: string): Request {
  return new Request('http://localhost/api/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'resources/read', params: { uri } }),
  });
}
