export type RateLimitRule = { limit: number; windowMs: number };
export type RateLimitResult = { ok: true; remaining: number } | { ok: false; retryAfterSeconds: number };

export const MCP_RATE_LIMITS: Record<'token' | 'anonymous' | 'failedAuth', RateLimitRule> = {
  token: { limit: 0, windowMs: 60_000 },
  anonymous: { limit: 0, windowMs: 60_000 },
  failedAuth: { limit: 0, windowMs: 60_000 },
};

export function createRateLimiter(_options: RateLimitRule & { now?: () => number; maxKeys?: number }) {
  return {
    hit: (_key: string): RateLimitResult => ({ ok: true, remaining: 0 }),
    check: (_key: string): RateLimitResult => ({ ok: true, remaining: 0 }),
    size: () => 0,
  };
}
