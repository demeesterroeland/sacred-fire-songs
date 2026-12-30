import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

// Chore 10.1.16 (#799): the `pr-policy` job warns, never fails, when a PR raises
// a count in testing/bdd/pending-baseline.json.
describe('pendingBaselineWarning CLI', () => {
  const cli = path.resolve(__dirname, '../../../../scripts/cicd/lib/pendingBaselineWarning.mjs');
  const dir = mkdtempSync(path.join(tmpdir(), 'baseline-warning-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const baseline = (name: string, counts: Record<string, number>) => {
    const file = path.join(dir, name);
    writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(counts).map(([p, count]) => [p, { count }]))));
    return file;
  };
  const run = (base: string, head: string) => {
    const summary = path.join(dir, `summary-${path.basename(head)}`);
    writeFileSync(summary, '');
    const r = spawnSync(process.execPath, [cli, base, head], {
      encoding: 'utf8',
      env: { ...process.env, GITHUB_STEP_SUMMARY: summary },
    });
    return { status: r.status, output: r.stdout + r.stderr, summary: readFileSync(summary, 'utf8') };
  };
  const base = baseline('base.json', { unit: 47, seed: 13 });

  it('warns in an annotation and the step summary for each count that went up, without failing', () => {
    const r = run(base, baseline('up.json', { unit: 48, seed: 12 }));

    expect(r.output).toContain(
      '::warning file=testing/bdd/pending-baseline.json::unit pending baseline went up: 47 -> 48',
    );
    expect(r.output).not.toContain('seed pending baseline went up');
    expect(r.summary).toContain('unit pending baseline went up: 47 -> 48');
    expect(r.status).toBe(0);
  });

  it('stays quiet when no count went up', () => {
    const r = run(base, baseline('down.json', { unit: 46, seed: 13 }));

    expect(r.output).not.toContain('::warning');
    expect(r.status).toBe(0);
  });

  it('warns about a profile that the base baseline does not have', () => {
    const r = run(base, baseline('new-profile.json', { unit: 47, seed: 13, ci: 2 }));

    expect(r.output).toContain('ci pending baseline went up: 0 -> 2');
  });

  it('has nothing to compare when the base branch has no baseline file', () => {
    const r = run(path.join(dir, 'none.json'), baseline('first.json', { unit: 47 }));

    expect(r.output).toContain('nothing to compare');
    expect(r.output).not.toContain('::warning');
    expect(r.status).toBe(0);
  });

  it('warns instead of failing when it cannot read the head baseline', () => {
    const r = run(base, path.join(dir, 'gone.json'));

    expect(r.output).toMatch(/::warning .*could not run/);
    expect(r.status).toBe(0);
  });
});
