export type RateLimitRule = { limit: number; windowMs: number };
export type RateLimitResult = { ok: true; remaining: number } | { ok: false; retryAfterSeconds: number };

/**
 * MCP rate limits (Story 8.1.3, #709; owner decision Dec 5, 2026: anonymous read is allowed but
 * limited more strictly than token holders).
 * - token: per personal access token.
 * - anonymous: per client IP, for calls without a token.
 * - failedAuth: per client IP, for refused tokens; a valid token never counts. Past the limit a
 *   refused token gets 429 instead of 401 and the address moves to the `throttled` lookup lane
 *   (lookupGate.ts). It never refuses a valid token (#808).
 */
export const MCP_RATE_LIMITS: Record<'token' | 'anonymous' | 'failedAuth', RateLimitRule> = {
  token: { limit: 120, windowMs: 60_000 },
  anonymous: { limit: 30, windowMs: 60_000 },
  failedAuth: { limit: 10, windowMs: 60_000 },
};

export type RateLimiter = {
  /** Counts one call for `key` and says whether it is allowed. */
  hit(key: string): RateLimitResult;
  /** Says whether a call for `key` would be allowed, without counting it. */
  check(key: string): RateLimitResult;
  /** Number of keys held in memory. */
  size(): number;
};

type Window = { startedAt: number; count: number };

/**
 * Fixed-window counter in the memory of one server process. A self-hosted single instance is
 * covered; several instances each keep their own counters (the effective limit then multiplies).
 */
export function createRateLimiter(
  options: RateLimitRule & { now?: () => number; maxKeys?: number }
): RateLimiter {
  const { limit, windowMs, now = Date.now, maxKeys = 10_000 } = options;
  const windows = new Map<string, Window>();

  const current = (key: string, at: number): Window | undefined => {
    const window = windows.get(key);
    if (window && at - window.startedAt < windowMs) return window;
    if (window) windows.delete(key);
    return undefined;
  };

  const prune = (at: number) => {
    for (const [key, window] of windows) {
      if (at - window.startedAt >= windowMs) windows.delete(key);
    }
  };

  const result = (window: Window | undefined, at: number): RateLimitResult => {
    const count = window?.count ?? 0;
    if (window && count >= limit) {
      return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((window.startedAt + windowMs - at) / 1000)) };
    }
    return { ok: true, remaining: limit - count };
  };

  const hit = (key: string): RateLimitResult => {
    const at = now();
    let window = current(key, at);
    if (window && window.count >= limit) return result(window, at);
    if (!window) {
      if (windows.size >= maxKeys) prune(at);
      // Still full: drop the oldest window (Map keeps insertion order) so memory stays bounded.
      if (windows.size >= maxKeys) windows.delete(windows.keys().next().value as string);
      window = { startedAt: at, count: 0 };
      windows.set(key, window);
    }
    window.count += 1;
    return { ok: true, remaining: limit - window.count };
  };

  return {
    hit,
    check(key) {
      const at = now();
      return result(current(key, at), at);
    },
    size: () => windows.size,
  };
}
