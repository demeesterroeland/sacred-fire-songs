export type LookupGateRule = {
  /** Lookups that may run at the same time. */
  maxConcurrent: number;
};

export type LookupGate = {
  /** Runs `lookup` as soon as a slot is free, in order of arrival. */
  run<T>(lookup: () => Promise<T>): Promise<T>;
};

/** Caps how many token lookups run at the same time; the others wait for a slot. */
export function createLookupGate({ maxConcurrent }: LookupGateRule): LookupGate {
  let running = 0;
  const waiting: (() => void)[] = [];

  const acquire = async (): Promise<void> => {
    if (running < maxConcurrent) {
      running += 1;
      return;
    }
    await new Promise<void>((resolve) => waiting.push(resolve));
  };

  /** Hands the slot to the next waiting lookup, or frees it. */
  const release = () => {
    const next = waiting.shift();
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

export type LookupLanes = Record<'normal' | 'throttled', LookupGate>;

/**
 * Database lookups of access tokens (#808), per server process.
 * - normal: any token from an address within the refused-token limit.
 * - throttled: tokens from an address past that limit. They are still looked up, because only the
 *   lookup tells a valid token from junk, but few at a time.
 */
export const PAT_LOOKUP_LANES: Record<keyof LookupLanes, LookupGateRule> = {
  normal: { maxConcurrent: 10 },
  throttled: { maxConcurrent: 2 },
};

export function createLookupLanes(rules = PAT_LOOKUP_LANES): LookupLanes {
  return { normal: createLookupGate(rules.normal), throttled: createLookupGate(rules.throttled) };
}
