// Story 8.1.4 (#710): the /api/mcp handler, driven by the SDK client and by raw requests.
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import type { McpCaller } from '@/lib/mcp/auth';
import { McpAuthError, toolInvalidInput, toolNotFound } from '@/lib/mcp/errors';
import { handleMcpRequest, type McpHandlerDeps } from '@/lib/mcp/handler';
import { lookupUnavailable } from '@/lib/mcp/lookupGate';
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

/** A raw JSON-RPC request, to see the HTTP status and headers. */
function post(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}
const call = (name: string, id: number | string = 7) => ({ jsonrpc: '2.0', id, method: 'tools/call', params: { name, arguments: {} } });

describe('a tool outside the scopes of the caller', () => {
  it('answers 401 with WWW-Authenticate: Bearer to a caller without a token', async () => {
    const response = await handlerFor(anonymous)(post(call('write_library')));
    expect(response.status).toBe(401);
    expect(response.headers.get('www-authenticate')).toBe('Bearer realm="sacred-fire-songs", scope="library:write"');
    expect(await response.json()).toEqual({
      jsonrpc: '2.0',
      id: 7,
      error: { code: -32000, message: 'authentication required: library:write', data: { code: 'unauthorized' } },
    });
  });

  it('answers 403 insufficient_scope to a token without the scope', async () => {
    const response = await handlerFor(tokenWith('songs:read'))(post(call('write_library')));
    expect(response.status).toBe(403);
    expect(response.headers.get('www-authenticate')).toBe(
      'Bearer realm="sacred-fire-songs", error="insufficient_scope", scope="library:write"'
    );
    expect(await response.json()).toMatchObject({
      id: 7,
      error: { message: 'insufficient scope: library:write required', data: { code: 'insufficient_scope' } },
    });
  });

  it('never runs the tool', async () => {
    let ran = false;
    const tools = [{ ...TOOLS[2], run: async () => ((ran = true), {}) }];
    await handlerFor(tokenWith('songs:read'), { tools })(post(call('write_library')));
    await handlerFor(anonymous, { tools })(post(call('write_library')));
    expect(ran).toBe(false);
  });
});

describe('a request that is refused before any tool', () => {
  const listTools = { jsonrpc: '2.0', id: 1, method: 'tools/list' };
  const refusedWith = (error: unknown, overrides: Record<string, unknown> = {}) =>
    handlerFor(anonymous, { authenticate: async () => Promise.reject(error), ...overrides })(post(listTools));

  it('answers 401 invalid_token to a token that does not work', async () => {
    const response = await refusedWith(new McpAuthError(401, 'invalid_token', 'invalid, expired or revoked access token'));
    expect(response.status).toBe(401);
    expect(response.headers.get('www-authenticate')).toBe('Bearer realm="sacred-fire-songs", error="invalid_token"');
    expect(await response.json()).toMatchObject({ id: null, error: { data: { code: 'invalid_token' } } });
  });

  it('answers 429 with the time until the window resets', async () => {
    const response = await refusedWith(
      new McpAuthError(429, 'rate_limited', 'rate limited: retry after 42 seconds', { retryAfterSeconds: 42 })
    );
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('42');
    expect(response.headers.has('www-authenticate')).toBe(false);
    expect(await response.json()).toMatchObject({ error: { data: { code: 'rate_limited' } } });
  });

  it.each([
    [0, '1'],
    [0.5, '2'],
    [0.999, '3'],
  ])('answers 503 when a token cannot be checked, and spreads the retries (random %d)', async (random, retryAfter) => {
    const response = await refusedWith(lookupUnavailable(), { random: () => random });
    expect(response.status).toBe(503);
    expect(response.headers.get('retry-after')).toBe(retryAfter);
    const { error } = await response.json();
    expect(error.data.code).toBe('unavailable');
    expect(error.message).not.toMatch(/\d/);
  });

  it('answers 503 without a retry time when the server is not configured', async () => {
    const response = await refusedWith(new McpAuthError(503, 'not_configured', 'access tokens are not configured'));
    expect(response.status).toBe(503);
    expect(response.headers.has('retry-after')).toBe(false);
  });

  it('answers 500 to an unexpected error and logs its name only', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const response = await refusedWith(new RangeError('secret detail'));
      expect(response.status).toBe(500);
      expect(await response.text()).not.toContain('secret detail');
      expect(log.mock.calls).toEqual([['[mcp] request failed', 'RangeError']]);
    } finally {
      log.mockRestore();
    }
  });
});

describe('a tool that fails', () => {
  const failing = (error: unknown) =>
    handlerFor(anonymous, { tools: [{ ...TOOLS[0], run: async () => Promise.reject(error) }] });
  const callFailing = async (error: unknown) => {
    const client = await connectMcpClient(failing(error));
    return client.callTool({ name: 'read_songs', arguments: {} });
  };

  it.each([
    ['not found', toolNotFound('song'), 'not found: song', 'not_found'],
    ['invalid input', toolInvalidInput('unknown cursor'), 'invalid input: unknown cursor', 'invalid_input'],
    [
      'rate limited',
      new McpAuthError(429, 'rate_limited', 'rate limited: retry after 3 seconds', { retryAfterSeconds: 3 }),
      'rate limited: retry after 3 seconds',
      'rate_limited',
    ],
  ])('tells the client: %s', async (_name, error, text, code) => {
    expect(await callFailing(error)).toMatchObject({
      isError: true,
      content: [{ type: 'text', text }],
      structuredContent: { error: { code } },
    });
  });

  it.each([
    ['an exception', new TypeError('invalid session eyJhbGciOi.eyJzdWIi.sig'), ['TypeError', undefined]],
    ['a database error', { code: 'PGRST301', message: 'JWT eyJhbGciOi.eyJzdWIi.sig' }, ['object', 'PGRST301']],
  ])('hides the message of %s and logs its name and code only', async (_name, error, logged) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const result = await callFailing(error);
      expect(result).toMatchObject({
        isError: true,
        content: [{ type: 'text', text: 'internal error' }],
        structuredContent: { error: { code: 'internal' } },
      });
      expect(log.mock.calls).toEqual([['[mcp] tool failed', 'read_songs', ...logged]]);
    } finally {
      log.mockRestore();
    }
  });

  it('names the wrong field when the input does not fit the schema', async () => {
    const client = await connectMcpClient(handlerFor(anonymous));
    const result = await client.callTool({ name: 'read_songs', arguments: { text: 5 } });
    expect(result.isError).toBe(true);
    expect((result.content as { text: string }[])[0].text).toMatch(/Input validation error.*text/s);
  });
});

describe('what the stateless endpoint does not accept', () => {
  const listTools = { jsonrpc: '2.0', id: 1, method: 'tools/list' };

  it.each(['GET', 'DELETE', 'PUT', 'PATCH', 'OPTIONS'])('answers 405 to %s without using up the rate limit', async (method) => {
    const authenticate = vi.fn(async () => anonymous);
    const response = await handlerFor(anonymous, { authenticate })(
      new Request('http://localhost/api/mcp', { method, headers: { accept: 'text/event-stream' } })
    );
    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('POST');
    expect(authenticate).not.toHaveBeenCalled();
  });

  it('refuses a batch, which would count as one call for the rate limit', async () => {
    const response = await handlerFor(anonymous)(post([listTools, { ...listTools, id: 2 }]));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: { code: -32600, message: expect.stringContaining('batch') } });
  });

  it('refuses a body over 256 KB', async () => {
    const response = await handlerFor(anonymous)(post({ ...listTools, params: { pad: 'x'.repeat(256 * 1024) } }));
    expect(response.status).toBe(413);
  });

  it('answers 400 to a body that is not JSON', async () => {
    const response = await handlerFor(anonymous)(post('{'));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: { code: -32700 } });
  });
});

describe('a request from a web page (Origin header)', () => {
  const listTools = { jsonrpc: '2.0', id: 1, method: 'tools/list' };
  const from = (origin: string, siteOrigin: string | null) =>
    handlerFor(anonymous, { siteOrigin })(post(listTools, { origin, host: 'localhost' }));

  it.each([
    ['another site', 'https://evil.example', 'https://songs.example', 403],
    ['a sandboxed page', 'null', 'https://songs.example', 403],
    ['the site itself', 'https://songs.example', 'https://songs.example', 200],
    ['another site, no SITE_URL', 'https://evil.example', null, 403],
    ['the address it asked for, no SITE_URL', 'http://localhost', null, 200],
  ])('%s', async (_name, origin, siteOrigin, status) => {
    expect((await from(origin, siteOrigin)).status).toBe(status);
  });
});
