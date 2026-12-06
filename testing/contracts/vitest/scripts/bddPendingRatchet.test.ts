import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs module without types
import { pendingScenarios } from '../../../../scripts/cicd/lib/bddPendingRatchet.mjs';

// Chore 10.1.16 (#799): the number of pending/undefined BDD scenarios may only go down.
// `scripts/cicd/lib/bddPendingRatchet.mjs` compares a Cucumber JSON report with
// testing/bdd/pending-baseline.json.

const FEATURE = 'testing/bdd/features/songs/song.feature';

const scenario = (name: string, line: number, ...statuses: string[]) => ({
  type: 'scenario',
  name,
  line,
  steps: statuses.map((status) => ({ result: { status } })),
});

const report = (...elements: ReturnType<typeof scenario>[]) => [{ uri: FEATURE, elements }];

describe('pendingScenarios', () => {
  it('lists scenarios with a pending or undefined step, once each, and nothing else', () => {
    const found = pendingScenarios(
      report(
        scenario('passes', 3, 'passed', 'passed'),
        scenario('pending', 8, 'passed', 'pending', 'skipped'),
        scenario('undefined', 13, 'undefined', 'undefined'),
        scenario('skipped', 18, 'skipped'),
        scenario('fails', 23, 'failed', 'skipped'),
      ),
    );

    expect(found).toEqual([
      { id: `${FEATURE} :: pending`, location: `${FEATURE}:8` },
      { id: `${FEATURE} :: undefined`, location: `${FEATURE}:13` },
    ]);
  });
});
