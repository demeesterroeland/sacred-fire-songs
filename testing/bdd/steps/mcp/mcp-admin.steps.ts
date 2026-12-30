// Story 8.1.9 (#915) — testing/bdd/features/mcp/mcp-admin.feature
import { After, Given, Then, When } from '@cucumber/cucumber';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { fetchAdminAccessTokens, revokeAnyAccessToken, setMcpSwitch } from '@/lib/admin/accessTokens';
import type { McpCaller } from '@/lib/mcp/auth';
import { handleMcpRequest, type McpHandlerDeps } from '@/lib/mcp/handler';
import { tokenStatus } from '@/lib/tokens/status';
import { profileIdByEmail, seedDb } from '../../support/db';
import { commit, st } from './mcp-endpoint.steps';

// ---- @unit -----------------------------------------------------------------------------------------------------------

const lookups = new WeakMap<object, number>();

Given('an MCP server that an admin switched off', function (this: object) {
  lookups.set(this, 0);
  const deps: McpHandlerDeps = {
    enabled: true,
    switchedOn: async () => false,
    authenticate: async () => {
      lookups.set(this, lookups.get(this)! + 1);
      return { kind: 'anonymous', clientIp: 'unknown', supabase: {} } as McpCaller;
    },
    tools: [],
  };
  st(this).deps = deps;
});

When('a client with a token connects', async function (this: object) {
  const request = new Request('http://localhost/api/mcp', {
    method: 'POST',
    headers: { authorization: 'Bearer sfs_pat_example', 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
  });
  st(this).responses = [await handleMcpRequest(request, st(this).deps!)];
});

Then('the HTTP answer is {int} with the reason {string}', async function (this: object, status: number, reason: string) {
  const [response] = st(this).responses;
  assert.equal(response.status, status);
  const body = (await response.json()) as { error: { data: { code: string } } };
  assert.equal(body.error.data.code, reason);
});

Then('no token was looked up', function (this: object) {
  assert.equal(lookups.get(this), 0);
});

// ---- @seed: a browser session of the seeded account against the local Supabase API -----------------------------------

const base64url = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');

/** What a signed-in browser sends: a JWT of the account without the `sfs_pat` claim. */
async function sessionOf(email: string): Promise<SupabaseClient> {
  const payload = `${base64url({ alg: 'HS256', typ: 'JWT' })}.${base64url({
    sub: await profileIdByEmail(email),
    role: 'authenticated',
    aud: 'authenticated',
    exp: Math.floor(Date.now() / 1000) + 300,
  })}`;
  const jwt = `${payload}.${createHmac('sha256', process.env.SUPABASE_JWT_SECRET!).update(payload).digest('base64url')}`;
  // The MCP steps set these two to the local stack and put them back afterwards.
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    accessToken: async () => jwt,
  });
}

async function seededTokenId(world: object): Promise<string> {
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>('SELECT id FROM public.personal_access_tokens WHERE token_hash = $1', [
    st(world).tokenHash,
  ]);
  return rows[0].id;
}

const switched = new WeakSet<object>();

After({ tags: '@story-8.1.9 and @seed' }, async function (this: object) {
  if (switched.has(this)) await commit('UPDATE public.mcp_settings SET switched_on = true, changed_by = NULL', []);
});

When('{string} revokes that token in the admin view', async function (this: object, admin: string) {
  assert.equal(await revokeAnyAccessToken(await sessionOf(admin), await seededTokenId(this)), true);
});

Then(
  'the admin view shows the token of {string} as {string}',
  async function (this: object, member: string, status: string) {
    const id = await seededTokenId(this);
    const page = await fetchAdminAccessTokens(await sessionOf('admin@sfs.example'), 1);
    const token = page?.rows.find((row) => row.id === id);
    assert.ok(token, 'the admin view does not list the token');
    assert.equal(token.owner.id, await profileIdByEmail(member));
    assert.equal(tokenStatus(token), status);
  }
);

When(/^"([^"]*)" switches MCP (on|off)$/, async function (this: object, admin: string, position: string) {
  switched.add(this);
  assert.equal(await setMcpSwitch(await sessionOf(admin), position === 'on'), true);
});

Then('{string} cannot create a new token', async function (this: object, member: string) {
  const { error } = await (await sessionOf(member)).rpc('fn_create_pat', {
    p_name: 'While off',
    p_scopes: ['songs:read'],
    p_expires_in_days: 30,
  });
  assert.equal(error?.hint, 'mcp_switched_off');
});

Then('the client can list the tools again', async function (this: object) {
  assert.ok((await st(this).client!.listTools()).tools.length > 0);
});
