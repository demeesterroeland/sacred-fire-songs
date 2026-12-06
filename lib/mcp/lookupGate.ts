import { McpAuthError } from './errors';

export type LookupGateRule = {
  /** Lookups that may run at the same time. */
  maxConcurrent: number;
  /** Lookups that may wait for a slot; one more is refused at once. */
  maxWaiting: number;
  /** How long a lookup waits for a slot before it is refused. */
  maxWaitMs: number;
};

export type LookupGate = {
  /**
   * Runs `lookup` as soon as a slot is free, in order of arrival. Throws McpAuthError 503
   * `unavailable` when the queue is full or the wait takes too long; `lookup` then never runs.
   */
  run<T>(lookup: () => Promise<T>): Promise<T>;
};

const busy = () =>
  new McpAuthError(503, 'unavailable', 'access tokens cannot be checked right now: retry after 1 second', {
    retryAfterSeconds: 1,
  });

/** Caps how many token lookups run at the same time; the others wait for a slot, within bounds. */
export function createLookupGate({ maxConcurrent, maxWaiting, maxWaitMs }: LookupGateRule): LookupGate {
  let running = 0;
  /** Waiting lookups in order of arrival; calling one hands it a slot. */
  const waiting = new Set<() => void>();

  const acquire = async (): Promise<void> => {
    if (running < maxConcurrent) {
      running += 1;
      return;
    }
    if (waiting.size >= maxWaiting) throw busy();
    await new Promise<void>((resolve, reject) => {
      const start = () => {
        clearTimeout(timer);
        waiting.delete(start);
        resolve();
      };
      const timer = setTimeout(() => {
        waiting.delete(start);
        reject(busy());
      }, maxWaitMs);
      waiting.add(start);
    });
  };

  /** Hands the slot to the next waiting lookup, or frees it. */
  const release = () => {
    const [next] = waiting;
    if (next) next();
    else running -= 1;
  };

  return {
    async run(lookup) {
      await acquire();
      try {
        return await lookup();
      } finally {
        release();
      }
    },
  };
}

export type LookupLanes = Record<'known' | 'normal' | 'throttled', LookupGate>;

/**
 * Database lookups of access tokens (#808), per server process: at most 22 run at the same time.
 * - known: tokens whose last lookup succeeded (`createKnownTokens`). Junk never gets in here, so a
 *   flood of junk tokens cannot take these slots.
 * - normal: other tokens, from an address within the refused-token limit.
 * - throttled: other tokens, from an address past that limit. They are still looked up, because
 *   only the lookup tells a valid token from junk, but few at a time.
 */
export const PAT_LOOKUP_LANES: Record<keyof LookupLanes, LookupGateRule> = {
  known: { maxConcurrent: 10, maxWaiting: 200, maxWaitMs: 2_000 },
  normal: { maxConcurrent: 10, maxWaiting: 200, maxWaitMs: 2_000 },
  throttled: { maxConcurrent: 2, maxWaiting: 50, maxWaitMs: 2_000 },
};

export function createLookupLanes(rules = PAT_LOOKUP_LANES): LookupLanes {
  return {
    known: createLookupGate(rules.known),
    normal: createLookupGate(rules.normal),
    throttled: createLookupGate(rules.throttled),
  };
}

export type KnownTokens = {
  has(tokenHash: string): boolean;
  remember(tokenHash: string): void;
  forget(tokenHash: string): void;
};

/**
 * Hashes of tokens whose last lookup succeeded. It only picks the lane: every request is still
 * looked up, so a revoked token stops working at once. Past `maxTokens` the longest unused goes.
 */
export function createKnownTokens(maxTokens = 10_000): KnownTokens {
  const hashes = new Set<string>();
  return {
    has: (tokenHash) => hashes.has(tokenHash),
    remember(tokenHash) {
      hashes.delete(tokenHash);
      hashes.add(tokenHash);
      if (hashes.size > maxTokens) hashes.delete(hashes.values().next().value as string);
    },
    forget: (tokenHash) => void hashes.delete(tokenHash),
  };
}
