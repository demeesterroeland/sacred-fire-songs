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

/** A token that could not be checked: the lookup found no slot in time, hung or failed. */
export const lookupUnavailable = () =>
  new McpAuthError(503, 'unavailable', 'access tokens cannot be checked right now: retry after 1 second', {
    retryAfterSeconds: 1,
  });

/** Why a lookup got no slot: the queue was full, or the wait took too long. */
export type LookupRefusal = 'full' | 'timeout';

/** Caps how many token lookups run at the same time; the others wait for a slot, within bounds. */
export function createLookupGate(
  { maxConcurrent, maxWaiting, maxWaitMs }: LookupGateRule,
  onRefused: (reason: LookupRefusal) => void = () => {}
): LookupGate {
  let running = 0;
  /** Waiting lookups in order of arrival; calling one hands it a slot. */
  const waiting = new Set<() => void>();

  const acquire = async (): Promise<void> => {
    if (running < maxConcurrent) {
      running += 1;
      return;
    }
    if (waiting.size >= maxWaiting) {
      onRefused('full');
      throw lookupUnavailable();
    }
    await new Promise<void>((resolve, reject) => {
      const start = () => {
        clearTimeout(timer);
        waiting.delete(start);
        resolve();
      };
      const timer = setTimeout(() => {
        waiting.delete(start);
        onRefused('timeout');
        reject(lookupUnavailable());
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

/** A running lookup is given up after this long. */
export const PAT_LOOKUP_TIMEOUT_MS = 5_000;

/** A flood of junk tokens writes at most one warning per lane and reason in this time (#710). */
const REFUSAL_WARNING_INTERVAL_MS = 60_000;

/** Warns about refused lookups: the first at once, then at most once per interval with the number since. */
function refusalWarning(lane: keyof LookupLanes): (reason: LookupRefusal) => void {
  const warnedAt: Partial<Record<LookupRefusal, number>> = {};
  const refused: Record<LookupRefusal, number> = { full: 0, timeout: 0 };
  return (reason) => {
    refused[reason] += 1;
    const last = warnedAt[reason];
    if (last !== undefined && Date.now() - last < REFUSAL_WARNING_INTERVAL_MS) return;
    console.warn('[mcp] token lookups refused', { lane, reason, refused: refused[reason] });
    warnedAt[reason] = Date.now();
    refused[reason] = 0;
  };
}

export function createLookupLanes(rules = PAT_LOOKUP_LANES): LookupLanes {
  return {
    known: createLookupGate(rules.known, refusalWarning('known')),
    normal: createLookupGate(rules.normal, refusalWarning('normal')),
    throttled: createLookupGate(rules.throttled, refusalWarning('throttled')),
  };
}

export type KnownTokens = {
  /** The token id when the last lookup of this hash succeeded. */
  tokenId(tokenHash: string): string | undefined;
  remember(tokenHash: string, tokenId: string): void;
  forget(tokenHash: string): void;
};

/**
 * Tokens whose last lookup succeeded (hash → token id). It only picks the lane and the rate limit
 * to count: every request is still looked up, so a revoked token stops working at once. Past
 * `maxTokens` the longest unused goes.
 */
export function createKnownTokens(maxTokens = 10_000): KnownTokens {
  const ids = new Map<string, string>();
  return {
    tokenId: (tokenHash) => ids.get(tokenHash),
    remember(tokenHash, tokenId) {
      ids.delete(tokenHash);
      ids.set(tokenHash, tokenId);
      if (ids.size > maxTokens) ids.delete(ids.keys().next().value as string);
    },
    forget: (tokenHash) => void ids.delete(tokenHash),
  };
}
