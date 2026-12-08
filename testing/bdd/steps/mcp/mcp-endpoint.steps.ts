// Story 8.1.4 (#710) — testing/bdd/features/mcp/mcp-endpoint.feature
import { After, Given, Then, When } from '@cucumber/cucumber';
import type { Client } from '@modelcontextprotocol/sdk/client/index.js';
import type { SupabaseClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { POST } from '@/app/api/mcp/route';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest, type McpHandlerDeps } from '@/lib/mcp/handler';
import { lookupUnavailable } from '@/lib/mcp/lookupGate';
import { pageInput, paginate } from '@/lib/mcp/pagination';
import type { PatScope } from '@/lib/mcp/scopes';
import { hashPatToken } from '@/lib/mcp/token';
import { defineTool, type McpTool } from '@/lib/mcp/tools/tool';
import { isLocalUrl, localClient, LOCAL_DATABASE_URL } from '../../../../scripts/db/lib/localDatabase.mjs';
import { connectMcpClient } from '../../../support/mcpClient';
import { profileIdByEmail, seedDb } from '../../support/db';

interface EndpointState {
  deps?: McpHandlerDeps;
  responses: Response[];
  client?: Client;
  tokenHash?: string;
  songId?: string;
  tools?: Awaited<ReturnType<Client['listTools']>>['tools'];
  answer?: { isError: boolean; text: string };
  /** Environment to put back after the scenario. */
  env?: Record<string, string | undefined>;
}
const states = new WeakMap<object, EndpointState>();
export const st = (world: object): EndpointState => {
  let s = states.get(world);
  if (!s) states.set(world, (s = { responses: [] }));
  return s;
};

const ANONYMOUS: McpCaller = { kind: 'anonymous', clientIp: 'unknown', supabase: {} as SupabaseClient };

const post = (body: object) =>
  new Request('http://localhost/api/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, ...body }),
  });

export async function callTool(client: Client, name: string, args: Record<string, unknown>) {
  const result = await client.callTool({ name, arguments: args });
  return { isError: result.isError === true, text: (result.content as { text: string }[])[0].text };
}

/** Commits: the API reads over its own connection and cannot see the scenario's rolled-back transaction. */
export async function commit(sql: string, params: unknown[]): Promise<void> {
  const db = localClient({ connectionString: process.env.DATABASE_URL ?? LOCAL_DATABASE_URL });
  await db.connect();
  try {
    await db.query(sql, params);
  } finally {
    await db.end();
  }
}

// ---- @unit: the handler with in-memory callers and tools -------------------------------------------------------------

const serverWith = (tools: McpTool[], overrides: Partial<McpHandlerDeps> = {}): McpHandlerDeps => ({
  enabled: true,
  authenticate: async () => ANONYMOUS,
  tools,
  ...overrides,
});

Then('{string} answers 404', async function (path: string) {
  assert.equal(path, '/api/mcp');
  const before = process.env.MCP_ENABLED;
  delete process.env.MCP_ENABLED;
  try {
    assert.equal((await POST(post({ method: 'tools/list' }))).status, 404);
  } finally {
    if (before !== undefined) process.env.MCP_ENABLED = before;
  }
});

Given('an MCP server with a tool for the scope {string}', function (this: object, scope: string) {
  const tool = defineTool({
    name: 'guarded',
    title: 'Guarded',
    description: 'Needs a token',
    scope: scope as PatScope,
    readOnly: false,
    inputSchema: z.object({}),
    run: async () => assert.fail('the tool must not run'),
  });
  st(this).deps = serverWith([tool]);
});

When('a client without a token calls that tool', async function (this: object) {
  const s = st(this);
  s.responses = [await handleMcpRequest(post({ method: 'tools/call', params: { name: 'guarded', arguments: {} } }), s.deps!)];
});

Then(
  'the HTTP answer is {int} with a {string} header that starts with {string}',
  function (this: object, status: number, header: string, start: string) {
    const [response] = st(this).responses;
    assert.equal(response.status, status);
    assert.ok(response.headers.get(header)?.startsWith(start), `${header}: ${response.headers.get(header)}`);
  }
);

Given('an MCP server that cannot check tokens right now', function (this: object) {
  // A repeating sequence instead of chance, so the spread is the same in every run.
  let n = 0;
  st(this).deps = serverWith([], {
    authenticate: async () => Promise.reject(lookupUnavailable()),
    random: () => (n++ % 10) / 10,
  });
});

When('{int} clients with a token connect', async function (this: object, count: number) {
  const s = st(this);
  s.responses = await Promise.all(Array.from({ length: count }, () => handleMcpRequest(post({ method: 'tools/list' }), s.deps!)));
});

Then(
  'each gets {int} with a {string} of {int} to {int} seconds',
  function (this: object, status: number, header: string, min: number, max: number) {
    const { responses } = st(this);
    assert.ok(responses.length > 0);
    for (const response of responses) {
      assert.equal(response.status, status);
      const seconds = Number(response.headers.get(header));
      assert.ok(Number.isInteger(seconds) && seconds >= min && seconds <= max, `${header}: ${seconds}`);
    }
  }
);

Then('they are not all told the same number of seconds', function (this: object) {
  assert.ok(new Set(st(this).responses.map((response) => response.headers.get('retry-after'))).size > 1);
});

Given('an MCP server with a list tool over {int} songs', function (this: object, count: number) {
  const songs = Array.from({ length: count }, (_, id) => ({ id }));
  const tool = defineTool({
    name: 'list',
    title: 'List',
    description: 'Lists songs',
    scope: 'songs:read',
    readOnly: true,
    inputSchema: z.object({ ...pageInput }),
    run: (input) =>
      paginate(input, {
        position: z.number().int(),
        fetch: async (size, offset = 0) => songs.slice(offset, offset + size),
        next: (_last, size, offset = 0) => offset + size,
      }),
  });
  st(this).deps = serverWith([tool]);
});

When('a client asks that tool for {int} results', async function (this: object, limit: number) {
  const s = st(this);
  const client = await connectMcpClient((request) => handleMcpRequest(request, s.deps!));
  s.answer = await callTool(client, 'list', { limit });
});

Then('it gets {int} results and a cursor for the next page', function (this: object, count: number) {
  const page = JSON.parse(st(this).answer!.text) as { items: unknown[]; nextCursor: string | null };
  assert.equal(page.items.length, count);
  assert.ok(page.nextCursor);
});

// ---- @seed: the SDK client against the real route and the local Supabase API -----------------------------------------

const ENABLED_ENV = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'MCP_ENABLED'];

/** Switches MCP on for this process, with the settings of the local stack (TESTING.md, "Run the tests"). */
function enableMcp(world: object): void {
  const s = st(world);
  s.env ??= Object.fromEntries(ENABLED_ENV.map((name) => [name, process.env[name]]));
  const local = (name: string): string => {
    const value = process.env[name];
    assert.ok(value, `${name} must be set for the MCP @seed scenarios (see TESTING.md, "Run the tests")`);
    return value;
  };
  const url = local('NEXT_PUBLIC_SUPABASE_URL_DEV');
  assert.ok(isLocalUrl(url), 'the MCP @seed scenarios only use a Supabase API on this machine');
  local('SUPABASE_SECRET_KEY');
  local('SUPABASE_JWT_SECRET');
  process.env.NEXT_PUBLIC_SUPABASE_URL = url;
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = local('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV');
  process.env.MCP_ENABLED = 'true';
}

After({ tags: '@story-8.1.4 and @seed' }, async function (this: object) {
  const s = st(this);
  for (const [name, value] of Object.entries(s.env ?? {})) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
  if (s.tokenHash) await commit('DELETE FROM public.personal_access_tokens WHERE token_hash = $1', [s.tokenHash]);
});

Given('MCP is enabled and a client connects without a token', async function (this: object) {
  enableMcp(this);
  st(this).client = await connectMcpClient(POST);
});

Given(
  'MCP is enabled and {string} connects a client with the scopes {string}',
  async function (this: object, email: string, scopes: string) {
    enableMcp(this);
    const s = st(this);
    const token = `sfs_pat_${randomBytes(24).toString('hex')}`;
    s.tokenHash = hashPatToken(token);
    await commit(
      `INSERT INTO public.personal_access_tokens (owner_id, name, token_hash, token_prefix, scopes, expires_at)
       VALUES ($1, 'BDD 8.1.4', $2, left($3, 16), $4, now() + interval '1 day')`,
      [await profileIdByEmail(email), s.tokenHash, token, scopes.split(',')]
    );
    s.client = await connectMcpClient(POST, token);
  }
);

When('the client lists the tools', async function (this: object) {
  const s = st(this);
  s.tools = (await s.client!.listTools()).tools;
});

Then('it sees the tool {string}', function (this: object, name: string) {
  assert.ok(st(this).tools!.some((tool) => tool.name === name));
});

Then('it sees no tool that writes', function (this: object) {
  const { tools } = st(this);
  assert.deepEqual(tools!.filter((tool) => tool.annotations?.readOnlyHint !== true), []);
});

async function askForSong(world: object, where: string, params: unknown[] = []): Promise<void> {
  const s = st(world);
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>(`SELECT id FROM public.compositions WHERE ${where} ORDER BY id LIMIT 1`, params);
  assert.ok(rows[0], `the seed should hold a song where ${where}`);
  s.songId = rows[0].id;
  s.answer = await callTool(s.client!, 'get_song', { id: s.songId });
}

When('the client asks for a public song', async function (this: object) {
  await askForSong(this, 'is_public');
});

When('the client asks for a private song of {string}', async function (this: object, email: string) {
  await askForSong(this, 'NOT is_public AND owner_id = $1', [await profileIdByEmail(email)]);
});

When('the client asks for a private song of another member', async function (this: object) {
  await askForSong(this, 'NOT is_public AND owner_id <> $1', [await profileIdByEmail('member@sfs.example')]);
});

Then('it gets that song', function (this: object) {
  const { answer, songId } = st(this);
  assert.equal(answer!.isError, false, answer!.text);
  const song = JSON.parse(answer!.text) as { id: string; title: string };
  assert.equal(song.id, songId);
  assert.ok(song.title);
});

Then('the answer is {string}', function (this: object, text: string) {
  assert.deepEqual(st(this).answer, { isError: true, text });
});

When('the token is revoked', async function (this: object) {
  await commit('UPDATE public.personal_access_tokens SET revoked_at = now() WHERE token_hash = $1', [st(this).tokenHash]);
});

Then('the next call of the client is refused with {int}', async function (this: object, status: number) {
  await assert.rejects(st(this).client!.listTools(), { code: status });
});
