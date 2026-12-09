import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/lib/supabase/admin';
import { addressBucket } from './clientAddress';
import { fetchWithDatabaseTimeout } from './databaseTimeout';
import { errorName } from './errorName';
import { McpAuthError } from './errors';
import { MIN_JWT_SECRET_LENGTH, mintPatSessionJwt } from './jwt';
import {
  createKnownTokens,
  createLookupLanes,
  lookupUnavailable,
  PAT_LOOKUP_TIMEOUT_MS,
  type KnownTokens,
  type LookupLanes,
} from './lookupGate';
import { createRateLimiter, MCP_RATE_LIMITS, type RateLimiter, type RateLimitResult } from './rateLimit';
import { PAT_SCOPES, type PatScope } from './scopes';
import { hashPatToken, parseBearerToken } from './token';

/**
 * Token → session bridge for the MCP endpoint (Story 8.1.3, #709; Epic 8.1, #681).
 *
 * Row-level security stays the only gatekeeper. A request with a personal access token is checked
 * against the database (hash lookup with the service role, the only service-role call here) and
 * then runs with a short-lived JWT of the token owner: role `authenticated`, `sub` = owner, claim
 * `sfs_pat: { id, scopes }`. It sees and changes exactly what the owner may in the browser; the
 * scopes only narrow that (`requireScope`), and sensitive database functions refuse the claim. A
 * request without a token runs as `anon` (public catalog only). Both are rate limited.
 */

export type PatLookup = { tokenId: string; ownerId: string; scopes: string[] };

export type McpAuthDeps = {
  /** Token hash → live token of an active owner, or null (unknown, revoked, expired, owner suspended). */
  resolvePat(tokenHash: string, signal: AbortSignal): Promise<PatLookup | null>;
  /** Supabase client that sends `jwt` as the session of every request. */
  createTokenClient(jwt: string): SupabaseClient;
  /** Supabase client without a session (role anon). */
  createAnonymousClient(): SupabaseClient;
  /** The project JWT secret (server env `SUPABASE_JWT_SECRET`); without it tokens cannot be used. */
  jwtSecret: string | undefined;
  /**
   * Read the client address from X-Forwarded-For (server env `MCP_TRUST_PROXY=true`). Only set it
   * when a reverse proxy in front of the app appends that header; off (default), all callers share
   * one address bucket, because a client could otherwise choose its own address.
   */
  trustProxy?: boolean;
  limiters: { token: RateLimiter; anonymous: RateLimiter; failedAuth: RateLimiter };
  /** Caps on concurrent token lookups. */
  lookups: LookupLanes;
  /** Tokens that worked before; their lookups never queue behind junk. */
  knownTokens: KnownTokens;
};

export type McpTokenCaller = {
  kind: 'token';
  tokenId: string;
  ownerId: string;
  scopes: PatScope[];
  supabase: SupabaseClient;
};
export type McpAnonymousCaller = { kind: 'anonymous'; clientIp: string; supabase: SupabaseClient };
export type McpCaller = McpTokenCaller | McpAnonymousCaller;

/**
 * Client address for the anonymous and refused-token limits.
 * - `trustProxy` (server env `MCP_TRUST_PROXY=true`): the last X-Forwarded-For entry, which the
 *   nearest reverse proxy appends and a client cannot forge; IPv6 clients are grouped by /64.
 * - Otherwise the header is ignored, because a client that reaches the app directly could send any
 *   value and pick its own bucket. All callers then share the bucket "unknown".
 */
export function clientIpFromHeaders(headers: Headers, trustProxy = false): string {
  if (!trustProxy) return 'unknown';
  const forwarded = headers.get('x-forwarded-for');
  const last = forwarded
    ?.split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .pop();
  return last ? addressBucket(last) : 'unknown';
}

function rateLimited(result: Extract<RateLimitResult, { ok: false }>): McpAuthError {
  return new McpAuthError(429, 'rate_limited', `rate limited: retry after ${result.retryAfterSeconds} seconds`, {
    retryAfterSeconds: result.retryAfterSeconds,
  });
}

const invalidToken = () => new McpAuthError(401, 'invalid_token', 'invalid, expired or revoked access token');

/** Counts a refused credential for `ip`; past the limit the answer becomes 429. */
function refuseCredential(deps: McpAuthDeps, ip: string): McpAuthError {
  const counted = deps.limiters.failedAuth.hit(ip);
  return counted.ok ? invalidToken() : rateLimited(counted);
}

/** Gives up on a hanging lookup, so it frees its slot; the token is not counted as refused. */
async function resolveWithTimeout(deps: McpAuthDeps, tokenHash: string): Promise<PatLookup | null> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(lookupUnavailable());
      controller.abort();
    }, PAT_LOOKUP_TIMEOUT_MS);
  });
  try {
    return await Promise.race([deps.resolvePat(tokenHash, controller.signal), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

const isKnownScope = (scope: string): scope is PatScope => (PAT_SCOPES as readonly string[]).includes(scope);

export async function authenticateMcpRequest(
  request: Pick<Request, 'headers'>,
  deps: McpAuthDeps = defaultMcpAuthDeps()
): Promise<McpCaller> {
  const ip = clientIpFromHeaders(request.headers, deps.trustProxy === true);
  const credential = parseBearerToken(request.headers.get('authorization'));

  if (credential.kind === 'none') {
    const allowed = deps.limiters.anonymous.hit(ip);
    if (!allowed.ok) throw rateLimited(allowed);
    return { kind: 'anonymous', clientIp: ip, supabase: deps.createAnonymousClient() };
  }

  if (credential.kind === 'malformed') throw refuseCredential(deps, ip);

  if (!deps.jwtSecret || deps.jwtSecret.length < MIN_JWT_SECRET_LENGTH) {
    throw new McpAuthError(503, 'not_configured', 'access tokens are not configured on this server');
  }

  const countCall = (tokenId: string) => {
    const allowed = deps.limiters.token.hit(tokenId);
    if (!allowed.ok) throw rateLimited(allowed);
  };

  // A token that worked before is counted before its lookup, so it cannot hold the lookup slots.
  const tokenHash = hashPatToken(credential.token);
  const knownId = deps.knownTokens.tokenId(tokenHash);
  if (knownId !== undefined) countCall(knownId);

  // Too many refused tokens from this address slow its lookups down; they never refuse a valid token.
  const unknownLane = deps.limiters.failedAuth.check(ip).ok ? 'normal' : 'throttled';
  const lane = knownId !== undefined ? 'known' : unknownLane;
  const token = await deps.lookups[lane].run(() => resolveWithTimeout(deps, tokenHash));
  // Only a refused lookup counts towards the refused-token limit.
  if (!token) {
    deps.knownTokens.forget(tokenHash);
    throw refuseCredential(deps, ip);
  }
  deps.knownTokens.remember(tokenHash, token.tokenId);
  if (knownId === undefined) countCall(token.tokenId);

  const scopes = token.scopes.filter(isKnownScope);
  const jwt = mintPatSessionJwt({
    ownerId: token.ownerId,
    tokenId: token.tokenId,
    scopes,
    secret: deps.jwtSecret,
  });

  let supabase: SupabaseClient;
  try {
    supabase = deps.createTokenClient(jwt);
  } catch (error) {
    // Only the name: the message could quote the JWT, so it is neither logged nor passed on.
    console.error('[mcp] session client failed', errorName(error));
    throw new McpAuthError(503, 'not_configured', 'the database connection is not configured on this server');
  }
  return { kind: 'token', tokenId: token.tokenId, ownerId: token.ownerId, scopes, supabase };
}

// --- Default wiring (server env) -------------------------------------------------------------------

/** Rate limit counters live for the lifetime of the server process. */
const limiters = {
  token: createRateLimiter(MCP_RATE_LIMITS.token),
  anonymous: createRateLimiter(MCP_RATE_LIMITS.anonymous),
  failedAuth: createRateLimiter(MCP_RATE_LIMITS.failedAuth),
};

const lookups = createLookupLanes();
const knownTokens = createKnownTokens();

const sessionlessAuth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
/** Every request of a caller's client has a time limit, so a tool never waits for a hung database. */
const database = { fetch: fetchWithDatabaseTimeout };

function supabaseUrlAndKey(): { url: string; key: string } {
  // Same literal process.env reads as lib/supabase/server.ts (Next.js may inline them at build time).
  const url =
    process.env.NODE_ENV === 'development'
      ? process.env.NEXT_PUBLIC_SUPABASE_URL_DEV
      : process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NODE_ENV === 'development'
      ? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV
      : process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url?.trim() || !key?.trim()) {
    throw new McpAuthError(503, 'not_configured', 'the database connection is not configured on this server');
  }
  return { url: url.trim(), key: key.trim() };
}

/** Looks a token hash up with the service role (`fn_resolve_pat`, executable by the service role only). */
export async function resolvePatWithServiceRole(tokenHash: string, signal: AbortSignal): Promise<PatLookup | null> {
  const admin = createAdminClient();
  if (!admin) {
    throw new McpAuthError(503, 'not_configured', 'access tokens are not configured on this server');
  }
  const { data, error } = await admin.rpc('fn_resolve_pat', { p_token_hash: tokenHash }).abortSignal(signal);
  if (error) {
    // Only the code: the caller gets no database detail, and the log no token data.
    console.error('[mcp] token lookup failed', error.code);
    throw lookupUnavailable();
  }
  const row = (data as { token_id: string; owner_id: string; scopes: string[] }[] | null)?.[0];
  return row ? { tokenId: row.token_id, ownerId: row.owner_id, scopes: row.scopes } : null;
}

export function defaultMcpAuthDeps(): McpAuthDeps {
  return {
    resolvePat: resolvePatWithServiceRole,
    createTokenClient: (jwt) => {
      const { url, key } = supabaseUrlAndKey();
      // accessToken: every request carries the minted JWT; the client has no auth API of its own.
      return createSupabaseClient(url, key, { accessToken: async () => jwt, global: database });
    },
    createAnonymousClient: () => {
      const { url, key } = supabaseUrlAndKey();
      return createSupabaseClient(url, key, { auth: sessionlessAuth, global: database });
    },
    jwtSecret: process.env.SUPABASE_JWT_SECRET?.trim() || undefined,
    trustProxy: process.env.MCP_TRUST_PROXY?.trim().toLowerCase() === 'true',
    limiters,
    lookups,
    knownTokens,
  };
}
