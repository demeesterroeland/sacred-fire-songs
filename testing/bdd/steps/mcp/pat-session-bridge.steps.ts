import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import type { SupabaseClient } from '@supabase/supabase-js';
import { parse, stringify } from 'yaml';
import { authenticateMcpRequest, type McpAuthDeps, type McpCaller, type PatLookup } from '@/lib/mcp/auth';
import { McpAuthError } from '@/lib/mcp/errors';
import { createKnownTokens, createLookupLanes } from '@/lib/mcp/lookupGate';
import { createRateLimiter, MCP_RATE_LIMITS } from '@/lib/mcp/rateLimit';
import { requireScope, type PatScope } from '@/lib/mcp/scopes';
import { hashPatToken } from '@/lib/mcp/token';
import { literalJwtSecrets, serviceEnvironment } from '../../../support/composeSecrets';
import { readRepoFile } from '../../../support/workflowContract';
import { profileIdByEmail, queryAsServiceRole, queryAsUser, seedDb } from '../../support/db';
import type { SongBddWorld } from '../../support/world';

// ---------------------------------------------------------------------------
// Scenario state (testing/bdd/features/mcp/pat-session-bridge.feature)
// ---------------------------------------------------------------------------

type SongRow = { id: string; is_public: boolean; owner_id: string | null };

interface BridgeState {
  token?: string;
  tokenId?: string;
  ownerId?: string;
  deps?: McpAuthDeps;
  clock?: { now: number };
  ip?: string;
  /** JWTs minted for token sessions (never sent anywhere in these steps). */
  minted: string[];
  caller?: McpCaller;
  songs?: SongRow[];
  error?: McpAuthError;
  dbError?: string;
  /** A direct catalog write and the rows it changed in the token session (#822). */
  write?: { sql: string; changed: Record<string, unknown>[] };
  /** Outcome of each concurrent request: `token` or the refusal code. */
  outcomes?: string[];
  compose?: string;
  /** Literal JWT secrets the contract found (#822). */
  literals?: string[];
  /** Environment for `docker compose config`, and its result (#822). */
  composeEnv?: Record<string, string>;
  rendered?: { status: number | null; stdout: string; stderr: string };
}

const states = new WeakMap<SongBddWorld, BridgeState>();
function state(world: SongBddWorld): BridgeState {
  let s = states.get(world);
  if (!s) {
    s = { minted: [] };
    states.set(world, s);
  }
  return s;
}

const SECRET = 'bdd-jwt-secret-with-at-least-32-characters';
let tokenCounter = 0;
/** A fresh well-formed token: `sfs_pat_` + 48 alphanumerics. */
function newToken(): string {
  tokenCounter += 1;
  return `sfs_pat_${String(tokenCounter).padStart(8, '0')}${'Bdd709x'.repeat(6).slice(0, 40)}`;
}

const request = (headers: Record<string, string>) => new Request('http://localhost/api/mcp', { headers });

async function attempt(world: SongBddWorld, headers: Record<string, string>): Promise<void> {
  const s = state(world);
  s.caller = undefined;
  s.error = undefined;
  try {
    s.caller = await authenticateMcpRequest(request(headers), s.deps!);
  } catch (error) {
    if (!(error instanceof McpAuthError)) throw error;
    s.error = error;
  }
}

/** Test doubles for the Supabase clients: record the minted JWT, never call the network. */
function clientDoubles(s: BridgeState): Pick<McpAuthDeps, 'createTokenClient' | 'createAnonymousClient'> {
  return {
    createTokenClient: (jwt) => {
      s.minted.push(jwt);
      return { session: 'token' } as unknown as SupabaseClient;
    },
    createAnonymousClient: () => ({ session: 'anon' }) as unknown as SupabaseClient,
  };
}

// ---------------------------------------------------------------------------
// @seed: real fn_resolve_pat + the minted claims through row-level security
// ---------------------------------------------------------------------------

async function resolveWithServiceRole(tokenHash: string): Promise<PatLookup | null> {
  const rows = await queryAsServiceRole<{ token_id: string; owner_id: string; scopes: string[] }>(
    'SELECT token_id, owner_id, scopes FROM public.fn_resolve_pat($1)',
    [tokenHash]
  );
  return rows[0] ? { tokenId: rows[0].token_id, ownerId: rows[0].owner_id, scopes: rows[0].scopes } : null;
}

/** Runs `sql` with the claims of a minted JWT, as the Supabase API would (role + request.jwt.claims). */
async function queryWithJwt<T extends Record<string, unknown>>(jwt: string, sql: string): Promise<T[]> {
  const claims = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8')) as { role: string };
  assert.equal(claims.role, 'authenticated');
  const db = await seedDb();
  await db.query('SAVEPOINT pat_session');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify(claims)]);
    await db.query('SET LOCAL ROLE authenticated');
    const { rows } = await db.query<T>(sql);
    return rows;
  } finally {
    await db.query('ROLLBACK TO SAVEPOINT pat_session');
  }
}

Given(
  'the member {string} has an access token with scopes {string}',
  async function (this: SongBddWorld, email: string, scopes: string) {
    const s = state(this);
    s.ownerId = await profileIdByEmail(email);
    s.token = newToken();
    const db = await seedDb();
    const { rows } = await db.query<{ id: string }>(
      `INSERT INTO public.personal_access_tokens (owner_id, name, token_hash, token_prefix, scopes, expires_at)
       VALUES ($1, 'BDD 8.1.3', $2, left($3, 16), $4, now() + interval '30 days') RETURNING id`,
      [s.ownerId, hashPatToken(s.token), s.token, scopes.split(',')]
    );
    s.tokenId = rows[0].id;
    s.deps = {
      resolvePat: resolveWithServiceRole,
      ...clientDoubles(s),
      jwtSecret: SECRET,
      limiters: {
        token: createRateLimiter(MCP_RATE_LIMITS.token),
        anonymous: createRateLimiter(MCP_RATE_LIMITS.anonymous),
        failedAuth: createRateLimiter(MCP_RATE_LIMITS.failedAuth),
      },
      lookups: createLookupLanes(),
      knownTokens: createKnownTokens(),
    };
  }
);

Given('that token is revoked', async function (this: SongBddWorld) {
  const db = await seedDb();
  await db.query('UPDATE public.personal_access_tokens SET revoked_at = now() WHERE id = $1', [state(this).tokenId]);
});

Given('that token is expired', async function (this: SongBddWorld) {
  const db = await seedDb();
  await db.query(
    `UPDATE public.personal_access_tokens
        SET created_at = now() - interval '40 days', expires_at = now() - interval '1 day'
      WHERE id = $1`,
    [state(this).tokenId]
  );
});

When('a request with that token reads the songs', async function (this: SongBddWorld) {
  const s = state(this);
  await attempt(this, { authorization: `Bearer ${s.token}` });
  assert.equal(s.caller?.kind, 'token', `expected a token session, got ${s.error?.message}`);
  s.songs = await queryWithJwt<SongRow>(s.minted.at(-1)!, 'SELECT id, is_public, owner_id FROM public.compositions');
});

Then("it gets public songs and the member's own private songs", async function (this: SongBddWorld) {
  const s = state(this);
  const db = await seedDb();
  const { rows } = await db.query<{ public_count: number; own_private: number }>(
    `SELECT count(*) FILTER (WHERE is_public)::int AS public_count,
            count(*) FILTER (WHERE NOT is_public AND owner_id = $1)::int AS own_private
       FROM public.compositions`,
    [s.ownerId]
  );
  assert.ok(rows[0].own_private > 0, 'the seed should give the member private songs');
  assert.equal(s.songs!.filter((song) => song.is_public).length, rows[0].public_count);
  assert.equal(
    s.songs!.filter((song) => !song.is_public && song.owner_id === s.ownerId).length,
    rows[0].own_private
  );
});

Then("it never gets another member's private song", function (this: SongBddWorld) {
  const s = state(this);
  const foreign = s.songs!.filter((song) => !song.is_public && song.owner_id !== s.ownerId);
  assert.deepEqual(foreign, []);
});

const SENSITIVE_CALLS: Record<string, string> = {
  admin_set_user_role: `SELECT public.admin_set_user_role(
    (SELECT id FROM public.profiles WHERE email = 'member@sfs.example'), 'gatekeeper')`,
  fn_catalog_edits_export: 'SELECT public.fn_catalog_edits_export()',
  fn_create_pat: `SELECT public.fn_create_pat('From a token', ARRAY['songs:read'], 30)`,
  fn_link_song_as_version: 'SELECT public.fn_link_song_as_version(gen_random_uuid(), gen_random_uuid())',
  fn_accept_song_link_suggestion: 'SELECT public.fn_accept_song_link_suggestion(gen_random_uuid())',
  fn_decline_song_link_suggestion: 'SELECT public.fn_decline_song_link_suggestion(gen_random_uuid())',
  fn_reopen_song_link_suggestion: 'SELECT public.fn_reopen_song_link_suggestion(gen_random_uuid())',
};

When(
  'a request with that token calls the sensitive function {string}',
  async function (this: SongBddWorld, fn: string) {
    const s = state(this);
    await attempt(this, { authorization: `Bearer ${s.token}` });
    assert.equal(s.caller?.kind, 'token', `expected a token session, got ${s.error?.message}`);
    try {
      await queryWithJwt(s.minted.at(-1)!, SENSITIVE_CALLS[fn]);
    } catch (error) {
      s.dbError = (error as Error).message;
    }
  }
);

Then('the call is refused with {string}', function (this: SongBddWorld, message: string) {
  assert.equal(state(this).dbError, message);
});

// #822: direct catalog writes. Each write returns the rows it changed.
const CATALOG_WRITES: Record<string, (fixture: { song: string; other: string }) => string> = {
  'move a translation to another song': ({ song, other }) =>
    `UPDATE public.song_translations SET composition_id = '${other}'
      WHERE composition_id = '${song}' AND language = 'xx' RETURNING id`,
  'delete a song': ({ song }) => `DELETE FROM public.compositions WHERE id = '${song}' RETURNING id`,
};

When(/^a request with that token tries to (.+)$/, async function (this: SongBddWorld, write: string) {
  const s = state(this);
  const expert = await profileIdByEmail('expert@sfs.example');
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO public.compositions (title, owner_id, is_public)
     VALUES ('BDD 822 song', $1, true), ('BDD 822 other', $1, true) RETURNING id`,
    [expert]
  );
  const [song, other] = rows.map((row) => row.id);
  await db.query(`INSERT INTO public.song_translations (composition_id, language, title) VALUES ($1, 'xx', 'BDD')`, [song]);

  await attempt(this, { authorization: `Bearer ${s.token}` });
  assert.equal(s.caller?.kind, 'token', `expected a token session, got ${s.error?.message}`);
  const sql = CATALOG_WRITES[write]({ song, other });
  s.write = { sql, changed: await queryWithJwt(s.minted.at(-1)!, sql) };
});

Then('nothing changes', function (this: SongBddWorld) {
  assert.deepEqual(state(this).write!.changed, []);
});

Then('the same write still works for that admin in the browser', async function (this: SongBddWorld) {
  const s = state(this);
  const changed = await queryAsUser(s.ownerId!, s.write!.sql);
  assert.equal(changed.length, 1);
});

When('a request uses that token', async function (this: SongBddWorld) {
  await attempt(this, { authorization: `Bearer ${state(this).token}` });
});

Then('it is refused with status 401 and no session is created', function (this: SongBddWorld) {
  const s = state(this);
  assert.equal(s.error?.status, 401);
  assert.equal(s.caller, undefined);
  assert.deepEqual(s.minted, []);
});

// ---------------------------------------------------------------------------
// @unit: in-memory token store and clock
// ---------------------------------------------------------------------------

function unitDeps(world: SongBddWorld, tokens: Record<string, PatLookup>): McpAuthDeps {
  const s = state(world);
  s.clock = { now: 1_000_000 };
  const now = () => s.clock!.now;
  return {
    resolvePat: async (hash) => tokens[hash] ?? null,
    ...clientDoubles(s),
    jwtSecret: SECRET,
    limiters: {
      token: createRateLimiter({ ...MCP_RATE_LIMITS.token, now }),
      anonymous: createRateLimiter({ ...MCP_RATE_LIMITS.anonymous, now }),
      failedAuth: createRateLimiter({ ...MCP_RATE_LIMITS.failedAuth, now }),
    },
    lookups: createLookupLanes(),
    knownTokens: createKnownTokens(),
  };
}

Given('a valid access token with only the scope {string}', function (this: SongBddWorld, scope: string) {
  const s = state(this);
  s.token = newToken();
  s.deps = unitDeps(this, {
    [hashPatToken(s.token)]: { tokenId: 'token-1', ownerId: 'owner-1', scopes: [scope] },
  });
});

When('a request with that token needs the scope {string}', async function (this: SongBddWorld, scope: string) {
  const s = state(this);
  await attempt(this, { authorization: `Bearer ${s.token}` });
  assert.equal(s.caller?.kind, 'token');
  try {
    requireScope(s.caller!, scope as PatScope);
  } catch (error) {
    if (!(error instanceof McpAuthError)) throw error;
    s.error = error;
  }
});

Then('it is refused with the error {string}', function (this: SongBddWorld, message: string) {
  const s = state(this);
  assert.equal(s.error?.status, 403);
  assert.ok(s.error?.message.startsWith(message), `expected "${message}", got "${s.error?.message}"`);
});

Given('a client without a token at address {string}', function (this: SongBddWorld, ip: string) {
  const s = state(this);
  s.ip = ip;
  s.token = newToken();
  s.deps = unitDeps(this, {
    [hashPatToken(s.token)]: { tokenId: 'token-1', ownerId: 'owner-1', scopes: ['songs:read'] },
  });
});

When('it makes more calls than the anonymous rate limit allows', async function (this: SongBddWorld) {
  const s = state(this);
  for (let i = 0; i < MCP_RATE_LIMITS.anonymous.limit; i += 1) {
    await attempt(this, { 'x-forwarded-for': s.ip! });
    assert.equal(s.caller?.kind, 'anonymous', `call ${i + 1} should be allowed`);
  }
  await attempt(this, { 'x-forwarded-for': s.ip! });
});

Then('further calls get {string} until the window resets', async function (this: SongBddWorld, message: string) {
  const s = state(this);
  assert.equal(s.error?.status, 429);
  assert.ok(s.error?.message.startsWith(message), `expected "${message}", got "${s.error?.message}"`);
  assert.ok((s.error?.retryAfterSeconds ?? 0) > 0, 'a retry hint is given');

  await attempt(this, { 'x-forwarded-for': s.ip! });
  assert.equal(s.error?.code, 'rate_limited', 'still limited inside the window');

  s.clock!.now += MCP_RATE_LIMITS.anonymous.windowMs;
  await attempt(this, { 'x-forwarded-for': s.ip! });
  assert.equal(s.caller?.kind, 'anonymous', 'allowed again after the window resets');

  // Use the window up again for the next step.
  for (let i = 0; i < MCP_RATE_LIMITS.anonymous.limit; i += 1) await attempt(this, { 'x-forwarded-for': s.ip! });
  assert.equal(s.error?.code, 'rate_limited');
});

Then('a client with a valid token at the same address is not affected', async function (this: SongBddWorld) {
  const s = state(this);
  await attempt(this, { 'x-forwarded-for': s.ip!, authorization: `Bearer ${s.token}` });
  assert.equal(s.caller?.kind, 'token', `expected a token session, got ${s.error?.message}`);
});

// #808: rate limits never lock out valid tokens

Given('the proxy is not trusted', function (this: SongBddWorld) {
  const s = state(this);
  s.token = newToken();
  const deps = unitDeps(this, {
    [hashPatToken(s.token)]: { tokenId: 'token-1', ownerId: 'owner-1', scopes: ['songs:read'] },
  });
  s.deps = { ...deps, trustProxy: false };
});

Given('{int} requests with unknown tokens were refused', async function (this: SongBddWorld, count: number) {
  for (let i = 0; i < count; i += 1) {
    await attempt(this, { authorization: `Bearer ${newToken()}` });
    assert.equal(state(this).error?.code, 'invalid_token');
  }
});

When('a request arrives with a valid token', async function (this: SongBddWorld) {
  await attempt(this, { authorization: `Bearer ${state(this).token}` });
});

Then('it is served, not rate limited', function (this: SongBddWorld) {
  const s = state(this);
  assert.equal(s.error?.code, undefined);
  assert.equal(s.caller?.kind, 'token');
});

Given(
  '{int} concurrent requests with valid tokens from one address',
  async function (this: SongBddWorld, count: number) {
    const s = state(this);
    const tokens = Array.from({ length: count }, newToken);
    const deps = unitDeps(
      this,
      Object.fromEntries(
        tokens.map((token, i) => [hashPatToken(token), { tokenId: `token-${i}`, ownerId: 'owner-1', scopes: ['songs:read'] }])
      )
    );
    s.deps = { ...deps, trustProxy: true };
    s.outcomes = await Promise.all(
      tokens.map(async (token) => {
        try {
          const headers = { authorization: `Bearer ${token}`, 'x-forwarded-for': '203.0.113.7' };
          return (await authenticateMcpRequest(request(headers), s.deps!)).kind;
        } catch (error) {
          if (!(error instanceof McpAuthError)) throw error;
          return error.code;
        }
      })
    );
  }
);

Then('none is answered {string} by the refused-token limiter', function (this: SongBddWorld, code: string) {
  const { outcomes = [] } = state(this);
  assert.equal(outcomes.filter((outcome) => outcome === code).length, 0);
  assert.deepEqual([...new Set(outcomes)], ['token']);
});

// @ci-contract: docker-compose.yml

Given('docker-compose.yml', function (this: SongBddWorld) {
  state(this).compose = readRepoFile('docker-compose.yml');
});

Then(
  "the app's SUPABASE_JWT_SECRET is a variable reference without a literal value or fallback",
  function (this: SongBddWorld) {
    const compose = state(this).compose!;
    const names = serviceEnvironment(compose, 'app').map(([name]) => name);
    assert.ok(names.includes('SUPABASE_JWT_SECRET'), 'the app gets SUPABASE_JWT_SECRET');
    assert.deepEqual(literalJwtSecrets(compose), []);
  }
);

Then('the same file with a literal SUPABASE_JWT_SECRET is rejected', function (this: SongBddWorld) {
  const literal = state(this).compose!.replace(/- SUPABASE_JWT_SECRET=.*/, '- SUPABASE_JWT_SECRET=super-secret');
  assert.deepEqual(literalJwtSecrets(literal), ['app: SUPABASE_JWT_SECRET=super-secret']);
});

Given(
  /^its service "([^"]+)" has a literal JWT secret in its (environment|build arguments)$/,
  function (this: SongBddWorld, service: string, place: string) {
    const file = parse(state(this).compose!) as { services: Record<string, Record<string, unknown>> };
    const secret = { JWT_SECRET: 'super-secret' };
    Object.assign(file.services[service], place === 'environment' ? { environment: secret } : { build: { context: '.', args: secret } });
    state(this).compose = stringify(file);
  }
);

When('the contract checks the compose file', function (this: SongBddWorld) {
  state(this).literals = literalJwtSecrets(state(this).compose!);
});

Then('it fails and names the service {string}', function (this: SongBddWorld, service: string) {
  const { literals = [] } = state(this);
  assert.equal(literals.length, 1);
  assert.ok(literals[0].startsWith(`${service} `) || literals[0].startsWith(`${service}:`), literals[0]);
});

// #822: the real `docker compose config` (renders only, starts nothing). Only PATH and HOME come from the
// machine and no .env file is read, so a JWT_SECRET of the developer never decides the outcome.

const TEST_JWT_SECRET = 'test-only-jwt-secret-with-at-least-32-characters';

Given('JWT_SECRET is not set', function (this: SongBddWorld) {
  state(this).composeEnv = {};
});

Given('JWT_SECRET is set to a test value', function (this: SongBddWorld) {
  state(this).composeEnv = { JWT_SECRET: TEST_JWT_SECRET };
});

When('the compose file is rendered', function (this: SongBddWorld) {
  const s = state(this);
  const env = { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', ...s.composeEnv } as unknown as NodeJS.ProcessEnv;
  // A contributor without Docker skips this scenario; CI never does.
  if (!process.env.CI && spawnSync('docker', ['compose', 'version'], { env }).status !== 0) return 'skipped';
  const args = ['compose', '--env-file', '/dev/null', '-f', '-', 'config'];
  const { status, stdout, stderr } = spawnSync('docker', args, { env, input: s.compose, encoding: 'utf8' });
  s.rendered = { status, stdout, stderr };
});

Then('it fails with a message that names JWT_SECRET', function (this: SongBddWorld) {
  const { status, stderr } = state(this).rendered!;
  assert.notEqual(status, 0, 'docker compose config should fail');
  assert.match(stderr, /required variable JWT_SECRET is missing a value: set JWT_SECRET/);
});

Then('every JWT secret in it is that test value', function (this: SongBddWorld) {
  const { status, stdout, stderr } = state(this).rendered!;
  assert.equal(status, 0, stderr);
  const secrets = [...stdout.matchAll(/^\s+\w*JWT_SECRET: (.*)$/gm)].map(([, value]) => value);
  assert.deepEqual(secrets, Array(8).fill(TEST_JWT_SECRET));
});
