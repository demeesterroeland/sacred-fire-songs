import type { SupabaseClient } from '@supabase/supabase-js';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest, type McpHandlerDeps } from '@/lib/mcp/handler';
import { MCP_TOOLS } from '@/lib/mcp/tools';
import { connectMcpClient } from './mcpClient';

const OWNER_ID = '99999999-9999-9999-9999-999999999999';

/**
 * An MCP session in which the database shows exactly `songs` (by id): anonymous, or with a token of a user with `role`.
 * It only answers the song lookup, the lookup of where an old song id was linked to (`redirects`: old id → new id)
 * and, for a token, the lookup of that role: any other read or any write fails the call, so a tool that records
 * something (such as a view) cannot pass.
 */
export function songsOnlyCaller(
  songs: Record<string, unknown>,
  role: string | null = null,
  redirects: Record<string, string> = {}
): McpCaller {
  const rowsOf: Record<string, Record<string, unknown>> = {
    compositions: songs,
    composition_redirects: Object.fromEntries(Object.entries(redirects).map(([old, id]) => [old, { new_id: id }])),
    ...(role ? { profiles: { [OWNER_ID]: { role } } } : {}),
  };
  const supabase = {
    from: (table: string) => {
      const rows = rowsOf[table];
      if (!rows) throw new Error(`unexpected table: ${table}`);
      return {
        select: () => ({
          eq: (_column: string, id: string) => ({ maybeSingle: async () => ({ data: rows[id] ?? null, error: null }) }),
        }),
      };
    },
  } as unknown as SupabaseClient;
  if (!role) return { kind: 'anonymous', clientIp: 'unknown', supabase };
  return { kind: 'token', tokenId: 'token-1', ownerId: OWNER_ID, scopes: ['songs:read'], supabase };
}

/** The handler dependencies of such a session, with everything that is registered. */
export const songDeps = (
  songs: Record<string, unknown>,
  overrides: Partial<McpHandlerDeps> = {},
  role: string | null = null,
  redirects: Record<string, string> = {}
): McpHandlerDeps => {
  const caller = songsOnlyCaller(songs, role, redirects);
  return {
    enabled: true,
    authenticate: async () => caller,
    tools: MCP_TOOLS,
    ...overrides,
  };
};

export const connectSongClient = (
  songs: Record<string, unknown>,
  role: string | null = null,
  redirects: Record<string, string> = {}
) => connectMcpClient((request) => handleMcpRequest(request, songDeps(songs, {}, role, redirects)));

/** One tool call: whether it failed and the text of the answer. */
export async function callSongTool(
  songs: Record<string, unknown>,
  name: string,
  args: Record<string, unknown>,
  role: string | null = null,
  redirects: Record<string, string> = {}
) {
  const client = await connectSongClient(songs, role, redirects);
  const result = await client.callTool({ name, arguments: args });
  return { isError: result.isError === true, text: (result.content as { text: string }[])[0].text };
}
