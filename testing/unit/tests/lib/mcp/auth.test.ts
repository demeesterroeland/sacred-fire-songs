import { createHmac } from 'node:crypto';
import { inspect } from 'node:util';
import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import {
  authenticateMcpRequest,
  clientIpFromHeaders,
  defaultMcpAuthDeps,
  type McpAuthDeps,
} from '@/lib/mcp/auth';
import { McpAuthError } from '@/lib/mcp/errors';
import { createKnownTokens, createLookupLanes } from '@/lib/mcp/lookupGate';
import { createRateLimiter } from '@/lib/mcp/rateLimit';
import { requireScope } from '@/lib/mcp/scopes';
import { hashPatToken } from '@/lib/mcp/token';

const SECRET = 'test-jwt-secret-with-at-least-32-characters';
const TOKEN = `sfs_pat_${'Ab1'.repeat(16)}`;
const OWNER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const TOKEN_ID = '80999999-9999-4999-8999-999999990001';

type Fixture = {
  deps: McpAuthDeps;
  resolvePat: ReturnType<typeof vi.fn>;
  tokenJwts: string[];
};

function fixture(overrides: Partial<McpAuthDeps> = {}, lookup: Record<string, { tokenId: string; ownerId: string; scopes: string[] }> = {
  [hashPatToken(TOKEN)]: { tokenId: TOKEN_ID, ownerId: OWNER, scopes: ['songs:read'] },
}): Fixture {
  const tokenJwts: string[] = [];
  const resolvePat = vi.fn(async (hash: string) => lookup[hash] ?? null);
  const now = () => 1_000_000;
  const deps: McpAuthDeps = {
    resolvePat,
    createTokenClient: (jwt) => {
      tokenJwts.push(jwt);
      return { kind: 'token-client' } as unknown as SupabaseClient;
    },
    createAnonymousClient: () => ({ kind: 'anon-client' }) as unknown as SupabaseClient,
    jwtSecret: SECRET,
    trustProxy: true,
    limiters: {
      token: createRateLimiter({ limit: 5, windowMs: 60_000, now }),
      anonymous: createRateLimiter({ limit: 2, windowMs: 60_000, now }),
      failedAuth: createRateLimiter({ limit: 2, windowMs: 60_000, now }),
    },
    lookups: createLookupLanes(),
    knownTokens: createKnownTokens(),
    ...overrides,
  };
  return { deps, resolvePat, tokenJwts };
}

const request = (headers: Record<string, string> = {}) =>
  new Request('http://localhost/api/mcp', { headers: { 'x-forwarded-for': '203.0.113.7', ...headers } });
const withToken = (token = TOKEN, headers: Record<string, string> = {}) =>
  request({ authorization: `Bearer ${token}`, ...headers });

async function refusal(promise: Promise<unknown>): Promise<McpAuthError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof McpAuthError) return error;
    throw error;
  }
  throw new Error('expected a refusal');
}

const payload = (jwt: string) => JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'));

describe('authenticateMcpRequest (Story 8.1.3, #709)', () => {
  it('turns a valid token into a session of its owner with the token scopes', async () => {
    const { deps, resolvePat, tokenJwts } = fixture();
    const caller = await authenticateMcpRequest(withToken(), deps);

    expect(resolvePat).toHaveBeenCalledWith(hashPatToken(TOKEN), expect.any(AbortSignal));
    expect(caller).toMatchObject({ kind: 'token', tokenId: TOKEN_ID, ownerId: OWNER, scopes: ['songs:read'] });
    expect(caller.supabase).toEqual({ kind: 'token-client' });
    expect(tokenJwts).toHaveLength(1);
    const [header, body, signature] = tokenJwts[0].split('.');
    expect(signature).toBe(createHmac('sha256', SECRET).update(`${header}.${body}`).digest('base64url'));
    expect(payload(tokenJwts[0])).toMatchObject({
      sub: OWNER,
      role: 'authenticated',
      sfs_pat: { id: TOKEN_ID, scopes: ['songs:read'] },
    });
  });

  it('never sends the plain token to the lookup, only its hash', async () => {
    const { deps, resolvePat } = fixture();
    await authenticateMcpRequest(withToken(), deps);
    expect(JSON.stringify(resolvePat.mock.calls)).not.toContain(TOKEN);
  });

  it('refuses an unknown, revoked or expired token with 401 and creates no session', async () => {
    const { deps, tokenJwts } = fixture({}, {});
    const error = await refusal(authenticateMcpRequest(withToken(), deps));
    expect(error.status).toBe(401);
    expect(error.code).toBe('invalid_token');
    expect(tokenJwts).toEqual([]);
  });

  it('refuses a malformed credential with 401 without a database lookup', async () => {
    const { deps, resolvePat } = fixture();
    const error = await refusal(authenticateMcpRequest(request({ authorization: 'Bearer nope' }), deps));
    expect(error.status).toBe(401);
    expect(error.code).toBe('invalid_token');
    expect(resolvePat).not.toHaveBeenCalled();
  });

  it('drops scopes the server does not know', async () => {
    const { deps } = fixture({}, {
      [hashPatToken(TOKEN)]: { tokenId: TOKEN_ID, ownerId: OWNER, scopes: ['songs:read', 'admin:everything'] },
    });
    const caller = await authenticateMcpRequest(withToken(), deps);
    expect(caller.kind === 'token' && caller.scopes).toEqual(['songs:read']);
  });

  it('answers 503 when the server has no JWT secret, and never falls back to anonymous', async () => {
    const { deps } = fixture({ jwtSecret: undefined });
    const error = await refusal(authenticateMcpRequest(withToken(), deps));
    expect(error.status).toBe(503);
    expect(error.code).toBe('not_configured');
  });

  it('answers 503 for a JWT secret under 32 characters, before any lookup', async () => {
    const { deps, resolvePat } = fixture({ jwtSecret: 'too-short-secret' });
    await expect(authenticateMcpRequest(withToken(), deps)).rejects.toMatchObject({
      status: 503,
      code: 'not_configured',
    });
    expect(resolvePat).not.toHaveBeenCalled();
  });

  it('lets a request without a token read as anonymous', async () => {
    const { deps, resolvePat } = fixture();
    const caller = await authenticateMcpRequest(request(), deps);
    expect(caller).toMatchObject({ kind: 'anonymous', clientIp: '203.0.113.7' });
    expect(caller.supabase).toEqual({ kind: 'anon-client' });
    expect(resolvePat).not.toHaveBeenCalled();
  });

  it('rate limits anonymous calls per client IP, with a retry hint', async () => {
    const { deps } = fixture();
    await authenticateMcpRequest(request(), deps);
    await authenticateMcpRequest(request(), deps);
    const error = await refusal(authenticateMcpRequest(request(), deps));
    expect(error.status).toBe(429);
    expect(error.code).toBe('rate_limited');
    expect(error.retryAfterSeconds).toBe(60);

    // Another IP has its own window.
    await expect(authenticateMcpRequest(request({ 'x-forwarded-for': '198.51.100.1' }), deps)).resolves.toMatchObject({
      kind: 'anonymous',
    });
  });

  it('does not count a valid token against the anonymous limit of its IP', async () => {
    const { deps } = fixture();
    await authenticateMcpRequest(request(), deps);
    await authenticateMcpRequest(request(), deps);
    await expect(authenticateMcpRequest(request(), deps)).rejects.toMatchObject({ code: 'rate_limited' });
    await expect(authenticateMcpRequest(withToken(), deps)).resolves.toMatchObject({ kind: 'token' });
  });

  it('rate limits per token', async () => {
    const { deps } = fixture();
    for (let i = 0; i < 5; i += 1) await authenticateMcpRequest(withToken(), deps);
    const error = await refusal(authenticateMcpRequest(withToken(), deps));
    expect(error.status).toBe(429);
    expect(error.code).toBe('rate_limited');
  });

  it('answers a known token over its own limit without a lookup, so it cannot hold the lookup slots (#808)', async () => {
    const { deps, resolvePat } = fixture();
    await authenticateMcpRequest(withToken(), deps);
    const results = await Promise.allSettled(Array.from({ length: 50 }, () => authenticateMcpRequest(withToken(), deps)));
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(4);
    expect(resolvePat).toHaveBeenCalledTimes(5);
  });

  it('answers 429 instead of 401 for refused tokens past the limit of their address', async () => {
    const { deps } = fixture({}, {});
    await expect(authenticateMcpRequest(withToken(), deps)).rejects.toMatchObject({ code: 'invalid_token' });
    await expect(authenticateMcpRequest(withToken(), deps)).rejects.toMatchObject({ code: 'invalid_token' });
    await expect(authenticateMcpRequest(withToken(), deps)).rejects.toMatchObject({
      status: 429,
      code: 'rate_limited',
      retryAfterSeconds: 60,
    });
  });

  it.each([false, true])('serves a valid token after junk tokens used up the refused-token limit (trustProxy %s, #808)', async (trustProxy) => {
    const { deps } = fixture({ trustProxy });
    for (let i = 0; i < 10; i += 1) {
      await refusal(authenticateMcpRequest(withToken(`sfs_pat_${String(i).padStart(48, 'j')}`), deps));
    }
    const outcome = await authenticateMcpRequest(withToken(), deps).catch((error: McpAuthError) => error);
    expect(outcome).toMatchObject({ kind: 'token', tokenId: TOKEN_ID });
  });

  it('looks tokens up two at a time for an address past the refused-token limit (#808)', async () => {
    const { deps, resolvePat } = fixture({}, {});
    for (let i = 0; i < 2; i += 1) await refusal(authenticateMcpRequest(withToken(), deps));
    let running = 0;
    let mostRunning = 0;
    resolvePat.mockClear();
    resolvePat.mockImplementation(async () => {
      running += 1;
      mostRunning = Math.max(mostRunning, running);
      await new Promise((resolve) => setTimeout(resolve, 2));
      running -= 1;
      return null;
    });
    await Promise.all(Array.from({ length: 20 }, () => refusal(authenticateMcpRequest(withToken(), deps))));
    expect(resolvePat).toHaveBeenCalledTimes(20);
    expect(mostRunning).toBe(2);
  });

  it('serves concurrent valid requests from one address: lookups wait for a slot instead of being refused (#808)', async () => {
    const tokens = Array.from({ length: 25 }, (_, i) => `sfs_pat_${String(i).padStart(48, 'v')}`);
    const { deps, resolvePat } = fixture();
    let running = 0;
    let mostRunning = 0;
    resolvePat.mockImplementation(async (hash: string) => {
      running += 1;
      mostRunning = Math.max(mostRunning, running);
      await new Promise((resolve) => setTimeout(resolve, 5));
      running -= 1;
      return { tokenId: hash, ownerId: OWNER, scopes: ['songs:read'] };
    });

    const results = await Promise.allSettled(tokens.map((token) => authenticateMcpRequest(withToken(token), deps)));

    expect(results.map((result) => (result.status === 'fulfilled' ? result.value.kind : result.reason.code))).toEqual(
      tokens.map(() => 'token')
    );
    expect(resolvePat).toHaveBeenCalledTimes(25);
    expect(mostRunning).toBeLessThanOrEqual(10);
  });

  it('serves a token that worked before while junk tokens fill every other lookup slot (#808)', async () => {
    const { deps, resolvePat } = fixture({ trustProxy: false });
    await authenticateMcpRequest(withToken(), deps);

    // Junk lookups hang: first the normal slots fill up, then (past the refused-token limit) the throttled ones.
    const hanging: ((value: null) => void)[] = [];
    resolvePat.mockImplementation((hash: string) =>
      hash === hashPatToken(TOKEN)
        ? Promise.resolve({ tokenId: TOKEN_ID, ownerId: OWNER, scopes: ['songs:read'] })
        : new Promise((resolve) => hanging.push(resolve))
    );
    const flood = (count: number) =>
      Array.from({ length: count }, (_, i) =>
        refusal(authenticateMcpRequest(withToken(`sfs_pat_${String(i).padStart(48, 'f')}`), deps))
      );
    const junk = flood(300);
    for (let i = 0; i < 2; i += 1) await refusal(authenticateMcpRequest(request({ authorization: 'Bearer nope' }), deps));
    junk.push(...flood(300));

    const outcome = await authenticateMcpRequest(withToken(), deps).catch((error: McpAuthError) => error);
    expect(outcome).toMatchObject({ kind: 'token', tokenId: TOKEN_ID });

    // Let the flood drain.
    resolvePat.mockImplementation(async () => null);
    for (const finish of hanging) finish(null);
    await Promise.all(junk);
  });

  it('refuses a used token at once when it is revoked, and takes it out of the known lane (#808)', async () => {
    const lanes: string[] = [];
    const real = createLookupLanes();
    const spied = (lane: keyof typeof real) => ({
      run: <T,>(lookup: () => Promise<T>) => {
        lanes.push(lane);
        return real[lane].run(lookup);
      },
    });
    const { deps, resolvePat } = fixture({
      lookups: { known: spied('known'), normal: spied('normal'), throttled: spied('throttled') },
    });
    await authenticateMcpRequest(withToken(), deps);
    await authenticateMcpRequest(withToken(), deps);

    resolvePat.mockImplementation(async () => null);
    for (let i = 0; i < 2; i += 1) {
      expect(await refusal(authenticateMcpRequest(withToken(), deps))).toMatchObject({ status: 401, code: 'invalid_token' });
    }
    expect(lanes).toEqual(['normal', 'known', 'known', 'normal']);
  });

  it('does not count a valid token as refused after its lookup', async () => {
    const { deps } = fixture();
    for (let i = 0; i < 4; i += 1) await authenticateMcpRequest(withToken(), deps);
    const unknown = `sfs_pat_${'z'.repeat(48)}`;
    await expect(authenticateMcpRequest(withToken(unknown), deps)).rejects.toMatchObject({ code: 'invalid_token' });
  });
});

describe('token lookup timeout (#808)', () => {
  it('gives up on a lookup that hangs with 503, aborts it, frees its slot and counts no refusal', async () => {
    vi.useFakeTimers();
    try {
      const { deps, resolvePat } = fixture();
      const signals: (AbortSignal | undefined)[] = [];
      resolvePat.mockImplementation((_hash: string, signal?: AbortSignal) => {
        signals.push(signal);
        return new Promise(() => {});
      });
      const outcome = vi.fn();
      // As many hanging lookups as there are slots.
      for (let i = 0; i < 10; i += 1) void authenticateMcpRequest(withToken(), deps).then(outcome, outcome);

      await vi.advanceTimersByTimeAsync(4_999);
      expect(outcome).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      expect(outcome).toHaveBeenCalledTimes(10);
      for (const [error] of outcome.mock.calls) {
        expect(error).toMatchObject({ status: 503, code: 'unavailable', retryAfterSeconds: 1 });
      }
      expect(signals.map((signal) => signal?.aborted)).toEqual(Array(10).fill(true));
      expect(deps.limiters.failedAuth.check('203.0.113.7')).toEqual({ ok: true, remaining: 2 });

      resolvePat.mockImplementation(async () => ({ tokenId: TOKEN_ID, ownerId: OWNER, scopes: ['songs:read'] }));
      await expect(authenticateMcpRequest(withToken(), deps)).resolves.toMatchObject({ kind: 'token' });
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('default token lookup (#808)', () => {
  it('cancels its database request when the lookup is aborted', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://127.0.0.1:9');
    vi.stubEnv('SUPABASE_SECRET_KEY', 'secret-key');
    const requestSignals: (AbortSignal | null | undefined)[] = [];
    vi.stubGlobal('fetch', async (_url: unknown, init?: RequestInit) => {
      requestSignals.push(init?.signal);
      return new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } });
    });
    try {
      const controller = new AbortController();
      await expect(defaultMcpAuthDeps().resolvePat('a'.repeat(64), controller.signal)).resolves.toBe(null);
      controller.abort();
      expect(requestSignals.map((signal) => signal?.aborted)).toEqual([true]);
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });

  it('answers 503 unavailable when the database refuses the lookup, without quoting its error', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://127.0.0.1:9');
    vi.stubEnv('SUPABASE_SECRET_KEY', 'secret-key');
    vi.stubGlobal('fetch', async () =>
      Response.json({ code: '57P03', message: 'internal database detail' }, { status: 500 })
    );
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const error = await defaultMcpAuthDeps()
        .resolvePat('a'.repeat(64), new AbortController().signal)
        .catch((reason: unknown) => reason);
      expect(error).toMatchObject({ status: 503, code: 'unavailable', retryAfterSeconds: 1 });
      expect(inspect(error, { depth: Infinity, showHidden: true })).not.toContain('internal database detail');
      expect(log.mock.calls).toEqual([['[mcp] token lookup failed', '57P03']]);
    } finally {
      log.mockRestore();
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });
});

describe('clientIpFromHeaders', () => {
  it('takes the address the nearest proxy appended to X-Forwarded-For when the proxy is trusted', () => {
    expect(clientIpFromHeaders(new Headers({ 'x-forwarded-for': 'spoofed, 203.0.113.7' }), true)).toBe('203.0.113.7');
    expect(clientIpFromHeaders(new Headers({ 'x-forwarded-for': '203.0.113.7' }), true)).toBe('203.0.113.7');
  });

  it.each([
    ['2001:db8:1:2:aaaa::1', '2001:db8:1:2::/64'],
    ['2001:DB8:1:2:ffff:ffff:ffff:ffff', '2001:db8:1:2::/64'],
    ['2001:db8:1:3::1', '2001:db8:1:3::/64'],
    ['2001:db8::1', '2001:db8:0:0::/64'],
    ['::1', '0:0:0:0::/64'],
    ['[2001:db8:1:2::9]:51234', '2001:db8:1:2::/64'],
    ['fe80::1%eth0', 'fe80:0:0:0::/64'],
    ['::ffff:203.0.113.7', '203.0.113.7'],
    ['::ffff:cb00:7107', '203.0.113.7'],
  ])('groups IPv6 client %s as %s, because one client usually has a whole /64 (#808)', (address, bucket) => {
    expect(clientIpFromHeaders(new Headers({ 'x-forwarded-for': address }), true)).toBe(bucket);
  });

  it.each([
    ['203.0.113.9:51234', '203.0.113.9'],
    ['[203.0.113.9]:80', '203.0.113.9'],
    ['not-an-address', 'unknown'],
    ['203.0.113.9:port', 'unknown'],
    ['999.0.113.9', 'unknown'],
    ['x'.repeat(5_000), 'unknown'],
  ])('a port or a value that is no address never makes a new bucket: %s (#808)', (address, bucket) => {
    expect(clientIpFromHeaders(new Headers({ 'x-forwarded-for': address }), true)).toBe(bucket);
  });

  it('uses one shared bucket when no address is known', () => {
    expect(clientIpFromHeaders(new Headers(), true)).toBe('unknown');
  });

  it('ignores X-Forwarded-For unless a trusted proxy is configured', () => {
    expect(clientIpFromHeaders(new Headers({ 'x-forwarded-for': '203.0.113.7' }))).toBe('unknown');
    expect(clientIpFromHeaders(new Headers({ 'x-forwarded-for': '203.0.113.7' }), false)).toBe('unknown');
  });
});

describe('authenticateMcpRequest without a trusted proxy (#709)', () => {
  it('does not let a client escape the anonymous limit by sending its own X-Forwarded-For', async () => {
    const { deps } = fixture({ trustProxy: undefined });
    await authenticateMcpRequest(request({ 'x-forwarded-for': '198.51.100.1' }), deps);
    await authenticateMcpRequest(request({ 'x-forwarded-for': '198.51.100.2' }), deps);
    await expect(authenticateMcpRequest(request({ 'x-forwarded-for': '198.51.100.3' }), deps)).rejects.toMatchObject({
      code: 'rate_limited',
    });
  });

  it('does not let a client escape the refused-token limit by sending its own X-Forwarded-For', async () => {
    const { deps } = fixture({ trustProxy: false }, {});
    await refusal(authenticateMcpRequest(withToken(TOKEN, { 'x-forwarded-for': '198.51.100.1' }), deps));
    await refusal(authenticateMcpRequest(withToken(TOKEN, { 'x-forwarded-for': '198.51.100.2' }), deps));
    const error = await refusal(authenticateMcpRequest(withToken(TOKEN, { 'x-forwarded-for': '198.51.100.3' }), deps));
    expect(error.code).toBe('rate_limited');
  });
});

describe('the minted JWT never leaves the server (#709)', () => {
  it('is only handed to the Supabase client, never returned on the caller', async () => {
    const { deps, tokenJwts } = fixture();
    const caller = await authenticateMcpRequest(withToken(), deps);
    const returned = { ...caller, supabase: undefined };
    const jwt = tokenJwts[0];
    expect(jwt).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);
    const serialized = JSON.stringify(returned);
    expect(serialized).not.toContain(jwt);
    expect(serialized).not.toContain(jwt.split('.')[2]);
    expect(serialized).not.toMatch(/eyJ[\w-]+\.eyJ/);
  });

  it('never puts a JWT in a refusal (message, details or headers the route builds from it)', async () => {
    // Both refusals happen after a JWT was minted for the request, so a leak is possible at all.
    const minted: string[] = [];
    const failing = fixture({
      createTokenClient: (jwt) => {
        minted.push(jwt);
        throw new Error(`invalid session ${jwt}`);
      },
    });
    const clientError = await authenticateMcpRequest(withToken(), failing.deps).catch((error: unknown) => error);

    const narrow = fixture({
      createTokenClient: (jwt) => {
        minted.push(jwt);
        return { jwt } as unknown as SupabaseClient;
      },
    });
    const caller = await authenticateMcpRequest(withToken(), narrow.deps);
    const scopeError = await refusal((async () => requireScope(caller, 'library:write'))());

    expect(minted).toHaveLength(2);
    for (const error of [clientError, scopeError]) {
      const exposed = inspect(error, { depth: Infinity, showHidden: true });
      expect(exposed).not.toMatch(/eyJ[\w-]+\.eyJ/);
      for (const jwt of minted) expect(exposed).not.toContain(jwt.split('.')[2]);
    }
    expect(clientError).toMatchObject({ status: 503, code: 'not_configured' });
    expect(scopeError.code).toBe('insufficient_scope');
  });

  it('logs the name of a session client error, never its message (#710)', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const { deps } = fixture({
        createTokenClient: (jwt) => {
          throw new TypeError(`invalid session ${jwt}`);
        },
      });
      await refusal(authenticateMcpRequest(withToken(), deps));
      expect(log.mock.calls).toEqual([['[mcp] session client failed', 'TypeError']]);
    } finally {
      log.mockRestore();
    }
  });

  it('gives the default token client no auth API, so the JWT cannot reach /auth/v1', () => {
    const env = { ...process.env };
    try {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://127.0.0.1:54321';
      process.env.NEXT_PUBLIC_SUPABASE_URL_DEV = 'http://127.0.0.1:54321';
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'publishable-key';
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV = 'publishable-key';
      const client = defaultMcpAuthDeps().createTokenClient('header.payload.signature');
      expect(() => client.auth.getUser()).toThrow(/accessToken/);
    } finally {
      process.env = env;
    }
  });
});
