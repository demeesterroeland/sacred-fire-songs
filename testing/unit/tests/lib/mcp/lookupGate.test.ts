import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createKnownTokens, createLookupGate } from '@/lib/mcp/lookupGate';

/** A lookup that stays in flight until `finish` is called. */
function heldLookup() {
  let finish: (value: string) => void = () => {};
  const started = vi.fn();
  const lookup = () => {
    started();
    return new Promise<string>((resolve) => (finish = resolve));
  };
  return { lookup, started, finish: (value: string) => finish(value) };
}

const unavailable = { status: 503, code: 'unavailable', retryAfterSeconds: 1 };

describe('createLookupGate: a bounded wait (#808)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('refuses a lookup that waited too long, without running it, and leaves the queue usable', async () => {
    const gate = createLookupGate({ maxConcurrent: 1, maxWaiting: 5, maxWaitMs: 2_000 });
    const held = heldLookup();
    const first = gate.run(held.lookup);
    const late = vi.fn(async () => 'late');
    const outcome = vi.fn();
    void gate.run(late).then(outcome, outcome);

    await vi.advanceTimersByTimeAsync(1_999);
    expect(outcome).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(outcome).toHaveBeenCalledTimes(1);
    expect(outcome.mock.calls[0][0]).toMatchObject(unavailable);

    held.finish('first');
    await expect(first).resolves.toBe('first');
    expect(late).not.toHaveBeenCalled();
    await expect(gate.run(async () => 'next')).resolves.toBe('next');
  });

  it('refuses at once when too many lookups wait', async () => {
    const gate = createLookupGate({ maxConcurrent: 1, maxWaiting: 1, maxWaitMs: 2_000 });
    const held = heldLookup();
    const first = gate.run(held.lookup);
    const second = gate.run(async () => 'second');
    const third = vi.fn();
    void gate.run(async () => 'third').then(third, third);

    await vi.advanceTimersByTimeAsync(0);
    expect(third).toHaveBeenCalledTimes(1);
    expect(third.mock.calls[0][0]).toMatchObject(unavailable);

    held.finish('first');
    await expect(first).resolves.toBe('first');
    await expect(second).resolves.toBe('second');
  });

  it('frees the slot of a lookup that fails', async () => {
    const gate = createLookupGate({ maxConcurrent: 1, maxWaiting: 1, maxWaitMs: 2_000 });
    await expect(gate.run(() => Promise.reject(new Error('database down')))).rejects.toThrow('database down');
    await expect(gate.run(async () => 'next')).resolves.toBe('next');
  });
});

describe('createKnownTokens (#808)', () => {
  it('forgets the longest unused token when full', () => {
    const known = createKnownTokens(2);
    known.remember('a', 'token-a');
    known.remember('b', 'token-b');
    known.remember('a', 'token-a');
    known.remember('c', 'token-c');
    expect(['a', 'b', 'c'].map((hash) => known.tokenId(hash))).toEqual(['token-a', undefined, 'token-c']);
    known.forget('a');
    expect(known.tokenId('a')).toBe(undefined);
  });
});
