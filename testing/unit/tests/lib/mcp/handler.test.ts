// Story 8.1.4 (#710): the /api/mcp handler, driven by the SDK client and by raw requests.
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest, type McpHandlerDeps } from '@/lib/mcp/handler';
import type { PatScope } from '@/lib/mcp/scopes';
import packageJson from '@/package.json';
import { connectMcpClient } from '../../../../support/mcpClient';

const supabase = {} as SupabaseClient;
const anonymous: McpCaller = { kind: 'anonymous', clientIp: 'unknown', supabase };
const tokenWith = (...scopes: PatScope[]): McpCaller => ({
  kind: 'token',
  tokenId: 'token-1',
  ownerId: 'owner-1',
  scopes,
  supabase,
});

const tool = (name: string, scope: PatScope) => ({
  name,
  title: name,
  description: `Test tool ${name}`,
  scope,
  readOnly: !scope.endsWith(':write'),
  inputSchema: z.object({ text: z.string().optional() }),
  run: async (input: unknown) => ({ tool: name, input }),
});
const TOOLS = [tool('read_songs', 'songs:read'), tool('read_library', 'library:read'), tool('write_library', 'library:write')];

/** The handler with a fixed caller; `overrides` replaces single dependencies. */
function handlerFor(caller: McpCaller, overrides: Record<string, unknown> = {}) {
  const deps = { enabled: true, authenticate: async () => caller, tools: TOOLS, ...overrides } as unknown as McpHandlerDeps;
  return (request: Request) => handleMcpRequest(request, deps);
}

describe('a client lists the tools it may use', () => {
  it.each([
    ['a token with songs:read', tokenWith('songs:read'), ['read_songs']],
    ['a token with both library scopes', tokenWith('library:read', 'library:write'), ['read_library', 'write_library']],
    ['a token without a scope that has tools', tokenWith('songs:write'), []],
    ['no token', anonymous, ['read_songs']],
  ])('%s', async (_name, caller, expected) => {
    const client = await connectMcpClient(handlerFor(caller));
    const { tools } = await client.listTools();
    expect(tools.map(({ name }) => name)).toEqual(expected);
  });

  it('tells the client the server name and version and which tools only read', async () => {
    const client = await connectMcpClient(handlerFor(tokenWith('songs:read', 'library:write')));
    expect(client.getServerVersion()).toMatchObject({ name: packageJson.name, version: packageJson.version });
    const { tools } = await client.listTools();
    expect(tools.map(({ annotations }) => annotations?.readOnlyHint)).toEqual([true, false]);
  });

  it('runs a tool with the validated input', async () => {
    const client = await connectMcpClient(handlerFor(anonymous));
    const result = await client.callTool({ name: 'read_songs', arguments: { text: 'agua', extra: 1 } });
    expect(result.isError).toBeFalsy();
    expect(JSON.parse((result.content as { text: string }[])[0].text)).toEqual({
      tool: 'read_songs',
      input: { text: 'agua' },
    });
  });
});
