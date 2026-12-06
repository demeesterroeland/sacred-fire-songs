import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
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

// Example rows share the outline's name; only their expanded steps differ.
const exampleRow = (line: number, step: object, status: string, keyword = 'Scenario Outline') => ({
  type: 'scenario',
  keyword,
  name: 'outline',
  line,
  steps: [{ keyword: 'Given ', ...step, result: { status } }],
});
const entryOf = (found: { id: string }[]) => ({ count: found.length, scenarios: found.map((p) => p.id).sort() });

describe('pendingScenarios: example rows of an outline are told apart', () => {
  const baseline = entryOf(pendingScenarios(report(exampleRow(20, { name: 'a drum' }, 'pending'))));

  it('fails when one example row of an outline is swapped for another', () => {
    const swapped = report(
      exampleRow(20, { name: 'a drum' }, 'passed'),
      exampleRow(21, { name: 'a flute' }, 'pending'),
    );
    const result = checkRatchet('unit', baseline, pendingScenarios(swapped));

    expect(result.ok).toBe(false);
    expect(result.message).toContain(`new pending: ${FEATURE} :: outline [`);
    expect(result.message).toContain(`(${FEATURE}:21)`);
  });

  it.each([
    ['data table', (cell: string) => ({ arguments: [{ rows: [{ cells: [cell] }] }] })],
    ['doc string', (content: string) => ({ arguments: [{ content }] })],
  ])('tells rows apart that differ only in a %s', (_kind, argument) => {
    const row = (value: string) => pendingScenarios(report(exampleRow(20, { name: 'a list', ...argument(value) }, 'pending')));

    expect(row('drum')[0].id).not.toBe(row('flute')[0].id);
  });

  // Gherkin also allows Examples under "Scenario:" and the synonym "Scenario Template:".
  it.each(['Scenario', 'Scenario Template'])('tells the example rows of a "%s" apart', (keyword) => {
    const rows = (drum: string, flute: string) =>
      pendingScenarios(
        report(
          exampleRow(20, { name: 'a drum' }, drum, keyword),
          exampleRow(21, { name: 'a flute' }, flute, keyword),
        ),
      );
    const result = checkRatchet('unit', entryOf(rows('pending', 'passed')), rows('passed', 'pending'));

    expect(result.ok).toBe(false);
  });

  it('keeps the id of a row when lines shift', () => {
    const moved = report(exampleRow(90, { name: 'a drum' }, 'pending'));

    expect(checkRatchet('unit', baseline, pendingScenarios(moved)).ok).toBe(true);
  });
});

describe('pendingScenarios: hooks', () => {
  it('counts a scenario whose Before hook is pending', () => {
    const hooked = {
      type: 'scenario',
      name: 'hooked',
      line: 5,
      steps: [
        { keyword: 'Before', hidden: true, result: { status: 'pending' } },
        { keyword: 'Given ', result: { status: 'skipped' } },
      ],
    };

    expect(pendingScenarios(report(hooked))).toEqual([{ id: `${FEATURE} :: hooked`, location: `${FEATURE}:5` }]);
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

  it('prints the replacement entry when the change looks like a rename', () => {
    const result = checkRatchet('unit', entry('a', 'old name'), [pending('a', 7), pending('new name', 12)]);

    expect(result.ok).toBe(false);
    expect(result.message).toContain(
      `If this is a rename, replace "unit" in testing/bdd/pending-baseline.json with:\n"unit": ${JSON.stringify(entry('a', 'new name'), null, 2)}`,
    );
  });

  it('never offers a replacement entry that raises the baseline', () => {
    const result = checkRatchet('unit', entry('done'), [pending('new one', 12), pending('another', 15)]);

    expect(result.message).not.toContain('replace "unit"');
  });

  it('fails when the baseline count does not match its scenario list', () => {
    const result = checkRatchet('unit', { count: 5, scenarios: entry('a').scenarios }, [pending('a', 7)]);

    expect(result.ok).toBe(false);
    expect(result.message).toContain('"count" is 5 but "scenarios" lists 1');
  });
});

describe('bddPendingRatchet CLI', () => {
  const cli = path.resolve(__dirname, '../../../../scripts/cicd/lib/bddPendingRatchet.mjs');
  const dir = mkdtempSync(path.join(tmpdir(), 'bdd-ratchet-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const write = (name: string, content: unknown) => {
    const file = path.join(dir, name);
    writeFileSync(file, JSON.stringify(content));
    return file;
  };
  const baseline = write('baseline.json', { unit: entry('a') });
  const run = (...args: string[]) => {
    const r = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
    return { status: r.status, output: r.stdout + r.stderr };
  };

  it('exits 0 when the report matches the baseline', () => {
    const file = write('same.json', report(scenario('a', 7, 'pending'), scenario('b', 9, 'passed')));
    const r = run('unit', '--report', file, '--baseline', baseline);

    expect(r.output).toContain('1 pending or undefined scenarios, baseline 1');
    expect(r.status).toBe(0);
  });

  it('exits 1 and names the new pending scenario', () => {
    const file = write('more.json', report(scenario('a', 7, 'pending'), scenario('b', 9, 'undefined')));
    const r = run('unit', '--report', file, '--baseline', baseline);

    expect(r.output).toContain(`new pending: ${FEATURE} :: b (${FEATURE}:9)`);
    expect(r.status).toBe(1);
  });

  it.each([
    ['the report is missing', 'unit', () => path.join(dir, 'nope.json'), /nope\.json/],
    ['the report is not a list', 'unit', () => write('object.json', { elements: [] }), /object\.json is not a Cucumber JSON report/],
    ['the report has no scenarios', 'unit', () => write('empty.json', []), /no scenarios/],
    ['the profile has no baseline entry', 'seed', () => write('ok.json', report(scenario('a', 7, 'passed'))), /no "seed" entry/],
  ])('fails closed when %s', (_case, profile, file, expected) => {
    const r = run(profile, '--report', file(), '--baseline', baseline);

    expect(r.output).toMatch(expected);
    expect(r.status).toBe(1);
  });

  it('fails with usage help when no profile is given', () => {
    const r = run();

    expect(r.output).toMatch(/usage/i);
    expect(r.status).toBe(1);
  });
});
