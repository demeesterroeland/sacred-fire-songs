/** The MCP endpoint over a fake catalog, driven by the SDK client (Story 8.1.5, #711). */
import type { Client } from '@modelcontextprotocol/sdk/client/index.js';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest } from '@/lib/mcp/handler';
import { MCP_TOOLS } from '@/lib/mcp/tools';
import { connectMcpClient } from './mcpClient';
import { mcpCatalog, type McpCatalog } from './mcpCatalog';

export const SITE = 'https://songs.example';

export function connectToCatalog(catalog: McpCatalog, siteOrigin: string | null = SITE): Promise<Client> {
  const caller: McpCaller = { kind: 'anonymous', clientIp: 'unknown', supabase: mcpCatalog(catalog) };
  return connectMcpClient((request) =>
    handleMcpRequest(request, { enabled: true, authenticate: async () => caller, tools: MCP_TOOLS, siteOrigin })
  );
}

export async function callTool(client: Client, name: string, args: Record<string, unknown> = {}) {
  const result = await client.callTool({ name, arguments: args });
  return { isError: result.isError === true, text: (result.content as { text: string }[])[0].text };
}

/** The data of a call that must succeed. */
export async function askTool<Data = Record<string, unknown>>(
  client: Client,
  name: string,
  args: Record<string, unknown> = {}
): Promise<Data> {
  const { isError, text } = await callTool(client, name, args);
  if (isError) throw new Error(`${name} failed: ${text}`);
  return JSON.parse(text) as Data;
}
