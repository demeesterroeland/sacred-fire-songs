import { describe, expect, it } from 'vitest';
import { createRateLimiter, MCP_RATE_LIMITS } from '@/lib/mcp/rateLimit';

function clock(start = 1_000_000) {
  let now = start;
  return { now: () => now, advance: (ms: number) => (now += ms) };
}

describe('createRateLimiter (Story 8.1.3, #709)', () => {
  it('allows up to the limit in a window, then refuses with a retry hint', () => {
    const time = clock();
    const limiter = createRateLimiter({ limit: 3, windowMs: 60_000, now: time.now });
    expect(limiter.hit('a')).toEqual({ ok: true, remaining: 2 });
    expect(limiter.hit('a')).toEqual({ ok: true, remaining: 1 });
    expect(limiter.hit('a')).toEqual({ ok: true, remaining: 0 });
    time.advance(15_500);
    expect(limiter.hit('a')).toEqual({ ok: false, retryAfterSeconds: 45 });
  });

  it('starts again when the window resets', () => {
    const time = clock();
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: time.now });
    limiter.hit('a');
    expect(limiter.hit('a').ok).toBe(false);
    time.advance(60_000);
    expect(limiter.hit('a')).toEqual({ ok: true, remaining: 0 });
  });

  it('counts every key on its own', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: clock().now });
    expect(limiter.hit('a').ok).toBe(true);
    expect(limiter.hit('a').ok).toBe(false);
    expect(limiter.hit('b').ok).toBe(true);
  });

  it('check() reports a refusal without counting', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 60_000, now: clock().now });
    expect(limiter.check('a')).toEqual({ ok: true, remaining: 1 });
    expect(limiter.check('a')).toEqual({ ok: true, remaining: 1 });
    limiter.hit('a');
    expect(limiter.check('a')).toEqual({ ok: false, retryAfterSeconds: 60 });
  });

  it('forgets expired windows so memory stays bounded', () => {
    const time = clock();
    const limiter = createRateLimiter({ limit: 1, windowMs: 1_000, now: time.now, maxKeys: 2 });
    limiter.hit('a');
    limiter.hit('b');
    time.advance(1_000);
    limiter.hit('c');
    expect(limiter.size()).toBe(1);
  });
});

describe('MCP_RATE_LIMITS', () => {
  it('limits anonymous clients more strictly than token holders (owner decision Dec 5, 2026)', () => {
    const perMinute = (rule: { limit: number; windowMs: number }) => (rule.limit * 60_000) / rule.windowMs;
    expect(perMinute(MCP_RATE_LIMITS.anonymous)).toBeLessThan(perMinute(MCP_RATE_LIMITS.token));
    expect(perMinute(MCP_RATE_LIMITS.failedAuth)).toBeLessThan(perMinute(MCP_RATE_LIMITS.anonymous));
  });

  it('counts reserved calls against the limit until they are released or committed', () => {
    const time = clock();
    const limiter = createRateLimiter({ limit: 2, windowMs: 60_000, now: time.now });
    const first = limiter.reserve('a');
    const second = limiter.reserve('a');
    expect(first.ok && second.ok).toBe(true);
    expect(limiter.reserve('a')).toEqual({ ok: false, retryAfterSeconds: 1 });

    if (first.ok) first.release();
    if (second.ok) second.commit();
    if (second.ok) second.commit(); // settling twice counts once
    expect(limiter.check('a')).toEqual({ ok: true, remaining: 1 });

    const third = limiter.reserve('a');
    expect(third.ok).toBe(true);
    if (third.ok) third.commit();
    time.advance(30_000);
    expect(limiter.reserve('a')).toEqual({ ok: false, retryAfterSeconds: 30 });
    expect(limiter.reserve('b').ok).toBe(true);
  });
});
