// Story 8.1.4 (#710): get_song, the first tool in the registry, through the endpoint with the SDK client.
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest } from '@/lib/mcp/handler';
import { MCP_TOOLS } from '@/lib/mcp/tools';
import { connectMcpClient } from '../../../../support/mcpClient';

const SONG_ID = '11111111-1111-1111-1111-111111111111';
const version = (id: string, kind: string, created_at: string) => ({
  id,
  version_name: `Version ${id}`,
  version_kind: kind,
  created_at,
  content_chordpro: '[G]secret lyrics',
  key: 'G',
  capo: 2,
});
const ROW = {
  title: 'Agua de estrellas',
  original_author: 'Ana',
  authors: ['Ana', 'Miguel'],
  owner_id: 'owner-of-the-song',
  is_public: true,
  song_versions: [version('v2', 'translation', '2026-01-01'), version('v1', 'original', '2026-02-01')],
  song_category_map: [{ categories: { name: 'Water', slug: 'water', parent: { name: 'Theme', slug: 'theme' } } }],
};

/** A session in which the database shows exactly `rows`. */
async function getSong(id: string, rows: Record<string, unknown>) {
  const supabase = {
    from: (table: string) => ({
      select: () => ({
        eq: (_column: string, value: string) => ({
          maybeSingle: async () => ({ data: table === 'compositions' ? (rows[value] ?? null) : null, error: null }),
        }),
      }),
    }),
  } as unknown as SupabaseClient;
  const caller: McpCaller = { kind: 'anonymous', clientIp: 'unknown', supabase };
  const client = await connectMcpClient((request) =>
    handleMcpRequest(request, { enabled: true, authenticate: async () => caller, tools: MCP_TOOLS })
  );
  const result = await client.callTool({ name: 'get_song', arguments: { id } });
  return { isError: result.isError === true, text: (result.content as { text: string }[])[0].text };
}

describe('get_song', () => {
  it('gives title, authors, categories and the versions in the order of the song page', async () => {
    const { isError, text } = await getSong(SONG_ID, { [SONG_ID]: ROW });
    expect(isError, text).toBe(false);
    expect(JSON.parse(text)).toEqual({
      id: SONG_ID,
      title: 'Agua de estrellas',
      authors: ['Ana', 'Miguel'],
      categories: [{ name: 'Water', group: 'Theme' }],
      versions: [
        { id: 'v1', name: 'Version v1', kind: 'original', key: 'G', capo: 2 },
        { id: 'v2', name: 'Version v2', kind: 'translation', key: 'G', capo: 2 },
      ],
    });
  });

  it('answers "not found" for a song the session cannot see', async () => {
    expect(await getSong(SONG_ID, {})).toEqual({ isError: true, text: 'not found: song' });
  });

  it('refuses an id that is not a UUID', async () => {
    const { isError, text } = await getSong('1 or 1=1', {});
    expect(isError).toBe(true);
    expect(text).toContain('Input validation error');
  });
});
