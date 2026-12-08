// Story 8.1.5 (#711): the prompt plan_playlist turns theme, length and languages into a task for the assistant.
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest } from '@/lib/mcp/handler';
import { MCP_TOOLS } from '@/lib/mcp/tools';
import { connectMcpClient } from '../../../../support/mcpClient';
import { connectToCatalog } from '../../../../support/mcpSession';

async function plan(args: Record<string, string>) {
  const client = await connectToCatalog({});
  const { messages } = await client.getPrompt({ name: 'plan_playlist', arguments: args });
  expect(messages).toHaveLength(1);
  expect(messages[0].role).toBe('user');
  return (messages[0].content as { text: string }).text;
}

describe('the prompt plan_playlist', () => {
  it('is offered with theme, length and languages', async () => {
    const client = await connectToCatalog({});
    const { prompts } = await client.listPrompts();
    expect(prompts).toMatchObject([
      {
        name: 'plan_playlist',
        arguments: [
          { name: 'theme', required: true },
          { name: 'length', required: false },
          { name: 'languages', required: false },
        ],
      },
      { name: 'explain_song' },
    ]);
  });

  it('asks for a proposal of that length in those languages, found with the tools', async () => {
    const text = await plan({ theme: 'water', length: '12', languages: 'es, en' });
    expect(text).toContain('12 songs');
    expect(text).toContain('"water"');
    expect(text).toContain('es, en');
    for (const tool of ['list_categories', 'search_songs', 'get_song']) expect(text).toContain(tool);
    expect(text).toContain('web link');
  });

  it('proposes 8 songs in any language when only the theme is given', async () => {
    const text = await plan({ theme: 'fire' });
    expect(text).toContain('8 songs');
    expect(text).toContain('any language');
  });

  it.each(['0', '51', 'many'])('refuses the length "%s"', async (length) => {
    await expect(plan({ theme: 'fire', length })).rejects.toThrow('length');
  });

  it('is not there for a token without songs:read, and asking for it is refused with 403', async () => {
    const caller: McpCaller = {
      kind: 'token',
      tokenId: 't',
      ownerId: 'o',
      scopes: ['library:read'],
      supabase: {} as SupabaseClient,
    };
    const client = await connectMcpClient((request) =>
      handleMcpRequest(request, { enabled: true, authenticate: async () => caller, tools: MCP_TOOLS })
    );
    expect((await client.listPrompts()).prompts).toEqual([]);
    await expect(client.getPrompt({ name: 'plan_playlist', arguments: { theme: 'fire' } })).rejects.toMatchObject({
      code: 403,
    });
  });
});
