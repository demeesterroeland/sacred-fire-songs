// Story 8.1.5 (#711): a client can attach a song as context with sfs://songs/{id}.
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest } from '@/lib/mcp/handler';
import type { PatScope } from '@/lib/mcp/scopes';
import { MCP_TOOLS } from '@/lib/mcp/tools';
import { connectMcpClient } from '../../../../support/mcpClient';
import { mcpCatalog } from '../../../../support/mcpCatalog';
import { askTool, connectToCatalog } from '../../../../support/mcpSession';

const SONG_ID = '11111111-1111-1111-1111-111111111111';
const OLD_ID = '22222222-2222-2222-2222-222222222222';
const SONG = {
  id: SONG_ID,
  title: 'Agua de estrellas',
  aliases: [],
  original_author: 'Ana',
  authors: ['Ana'],
  song_versions: [],
  song_translations: [],
  song_category_map: [],
};
const catalog = { tables: { compositions: [SONG], composition_redirects: [{ old_id: OLD_ID, new_id: SONG_ID }] } };

const connectAs = (scopes: PatScope[], supabase: SupabaseClient = mcpCatalog(catalog)) => {
  const caller: McpCaller = { kind: 'token', tokenId: 't', ownerId: 'o', scopes, supabase };
  return connectMcpClient((request) =>
    handleMcpRequest(request, { enabled: true, authenticate: async () => caller, tools: MCP_TOOLS })
  );
};

async function readJson(uri: string) {
  const client = await connectToCatalog(catalog);
  const { contents } = await client.readResource({ uri });
  const [content] = contents as { uri: string; mimeType: string; text: string }[];
  return { ...content, data: JSON.parse(content.text) as Record<string, unknown> };
}

describe('the resource sfs://songs/{id}', () => {
  it('is offered as a template', async () => {
    const client = await connectToCatalog(catalog);
    const { resourceTemplates } = await client.listResourceTemplates();
    expect(resourceTemplates).toMatchObject([
      { name: 'song', uriTemplate: 'sfs://songs/{id}', mimeType: 'application/json' },
      { name: 'song-version' },
    ]);
  });

  it('holds what get_song answers', async () => {
    const resource = await readJson(`sfs://songs/${SONG_ID}`);
    expect(resource).toMatchObject({ uri: `sfs://songs/${SONG_ID}`, mimeType: 'application/json' });
    const tool = await askTool(await connectToCatalog(catalog), 'get_song', { id: SONG_ID });
    expect(resource.data).toEqual(tool);
  });

  it('follows the redirect of a linked song', async () => {
    expect((await readJson(`sfs://songs/${OLD_ID}`)).data).toMatchObject({ id: SONG_ID, redirectedFrom: OLD_ID });
  });

  it.each([
    ['a song the caller cannot see', 'sfs://songs/33333333-3333-3333-3333-333333333333'],
    ['an id that is not a UUID', 'sfs://songs/1-or-1=1'],
  ])('answers "not found" for %s', async (_name, uri) => {
    const client = await connectToCatalog(catalog);
    await expect(client.readResource({ uri })).rejects.toThrow('not found: song');
  });

  it('does not show a database error to the client', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = {
      from: () => {
        throw new TypeError('secret detail');
      },
    } as unknown as SupabaseClient;
    try {
      const client = await connectAs(['songs:read'], broken);
      const error = await client.readResource({ uri: `sfs://songs/${SONG_ID}` }).catch((e: Error) => e);
      expect((error as Error).message).toContain('internal error');
      expect((error as Error).message).not.toContain('secret detail');
      expect(log.mock.calls).toEqual([['[mcp] resource failed', 'song', 'TypeError', undefined]]);
    } finally {
      log.mockRestore();
    }
  });

  it('is not there for a token without songs:read, and reading it is refused with 403', async () => {
    const client = await connectAs(['library:read']);
    expect((await client.listResourceTemplates()).resourceTemplates).toEqual([]);
    await expect(client.readResource({ uri: `sfs://songs/${SONG_ID}` })).rejects.toMatchObject({ code: 403 });
  });
});
