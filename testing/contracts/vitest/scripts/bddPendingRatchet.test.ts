import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs module without types
import { checkRatchet, pendingScenarios } from '../../../../scripts/cicd/lib/bddPendingRatchet.mjs';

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

const pending = (name: string, line: number) => ({ id: `${FEATURE} :: ${name}`, location: `${FEATURE}:${line}` });
const entry = (...names: string[]) => ({ count: names.length, scenarios: names.map((n) => `${FEATURE} :: ${n}`) });

describe('checkRatchet: pending scenarios cannot be added', () => {
  it('passes when exactly the baseline scenarios are pending, whatever their lines', () => {
    const result = checkRatchet('unit', entry('a', 'b'), [pending('b', 90), pending('a', 7)]);
    expect(result.ok).toBe(true);
  });

  it('fails above the baseline and names only the new pending scenario', () => {
    const result = checkRatchet('unit', entry('a'), [pending('a', 7), pending('new one', 12)]);

    expect(result.ok).toBe(false);
    expect(result.message).toContain('"unit": 2 pending or undefined scenarios, baseline 1');
    expect(result.message).toContain(`new pending: ${FEATURE} :: new one (${FEATURE}:12)`);
    expect(result.message).not.toContain(':: a (');
  });

  it('fails when one pending scenario is swapped for another and the count stays equal', () => {
    const result = checkRatchet('unit', entry('a'), [pending('new one', 12)]);

    expect(result.ok).toBe(false);
    expect(result.message).toContain(`new pending: ${FEATURE} :: new one`);
  });

  it('counts the examples of a scenario outline one by one', () => {
    const result = checkRatchet('unit', entry('outline'), [pending('outline', 20), pending('outline', 21)]);

    expect(result.ok).toBe(false);
    expect(result.message).toContain(`new pending: ${FEATURE} :: outline (${FEATURE}:20, ${FEATURE}:21)`);
  });
});

describe('checkRatchet: the baseline tightens', () => {
  it('fails when an implemented scenario is still in the baseline and prints the exact new entry', () => {
    const result = checkRatchet('seed', entry('z', 'done', 'a'), [pending('a', 7), pending('z', 9)]);

    expect(result.ok).toBe(false);
    expect(result.message).toContain(`no longer pending: ${FEATURE} :: done`);
    expect(result.message).toContain(
      `Replace "seed" in testing/bdd/pending-baseline.json with:\n"seed": ${JSON.stringify(entry('a', 'z'), null, 2)}`,
    );
  });

  it('notices one implemented example of a scenario outline', () => {
    const result = checkRatchet('unit', entry('outline', 'outline'), [pending('outline', 21)]);

    expect(result.ok).toBe(false);
    expect(result.message).toContain(`no longer pending: ${FEATURE} :: outline`);
  });

  it('does not offer a baseline update while new pending scenarios exist', () => {
    const result = checkRatchet('unit', entry('a'), [pending('new one', 12)]);

    expect(result.message).not.toContain('Replace "unit"');
  });

  it('fails when the baseline count does not match its scenario list', () => {
    const result = checkRatchet('unit', { count: 5, scenarios: entry('a').scenarios }, [pending('a', 7)]);

    expect(result.ok).toBe(false);
    expect(result.message).toContain('"count" is 5 but "scenarios" lists 1');
  });
});
