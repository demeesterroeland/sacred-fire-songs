import type { SupabaseClient } from '@supabase/supabase-js';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest, type McpHandlerDeps } from '@/lib/mcp/handler';
import { MCP_PROMPTS } from '@/lib/mcp/prompts';
import { MCP_RESOURCES } from '@/lib/mcp/resources';
import { MCP_TOOLS } from '@/lib/mcp/tools';
import { connectMcpClient } from './mcpClient';

/**
 * An anonymous MCP session in which the database shows exactly `songs` (by id). It only answers the song lookup: any
 * other read or any write fails the call, so a tool that records something (such as a view) cannot pass.
 */
export function songsOnlyCaller(songs: Record<string, unknown>): McpCaller {
  const supabase = {
    from: (table: string) => {
      if (table !== 'compositions') throw new Error(`unexpected table: ${table}`);
      return {
        select: () => ({
          eq: (_column: string, id: string) => ({ maybeSingle: async () => ({ data: songs[id] ?? null, error: null }) }),
        }),
      };
    },
  } as unknown as SupabaseClient;
  return { kind: 'anonymous', clientIp: 'unknown', supabase };
}

/** The handler dependencies of such a session, with everything that is registered. */
export const songDeps = (songs: Record<string, unknown>, overrides: Partial<McpHandlerDeps> = {}): McpHandlerDeps => {
  const caller = songsOnlyCaller(songs);
  return {
    enabled: true,
    authenticate: async () => caller,
    tools: MCP_TOOLS,
    resources: MCP_RESOURCES,
    prompts: MCP_PROMPTS,
    ...overrides,
  };
};

export const connectSongClient = (songs: Record<string, unknown>) =>
  connectMcpClient((request) => handleMcpRequest(request, songDeps(songs)));

/** One tool call: whether it failed and the text of the answer. */
export async function callSongTool(songs: Record<string, unknown>, name: string, args: Record<string, unknown>) {
  const client = await connectSongClient(songs);
  const result = await client.callTool({ name, arguments: args });
  return { isError: result.isError === true, text: (result.content as { text: string }[])[0].text };
}
