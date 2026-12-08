import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

// Chore 10.1.15 (#798): the `pr-policy` job warns, never fails, when a PR adds a scenario to
// testing/bdd/e2e-unlinked.json (the allowlist of @e2e scenarios that no Playwright test proves).
describe('e2eAllowlistWarning CLI', () => {
  const cli = path.resolve(__dirname, '../../../../scripts/cicd/lib/e2eAllowlistWarning.mjs');
  const dir = mkdtempSync(path.join(tmpdir(), 'e2e-allowlist-warning-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const allowlist = (name: string, scenarios: string[]) => {
    const file = path.join(dir, name);
    writeFileSync(file, JSON.stringify({ count: scenarios.length, scenarios }));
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
  const base = allowlist('base.json', ['first-scenario', 'second-scenario']);

  it('warns in an annotation and the step summary for each scenario that is new on the list, without failing', () => {
    const r = run(base, allowlist('grown.json', ['first-scenario', 'second-scenario', 'third-scenario']));

    expect(r.output).toContain('::warning file=testing/bdd/e2e-unlinked.json::e2e allowlist has new entries: third-scenario');
    expect(r.summary).toContain('third-scenario');
    expect(r.status).toBe(0);
  });

  it('warns about a swap too: the same length with another scenario on it is a new entry', () => {
    const r = run(base, allowlist('swapped.json', ['first-scenario', 'other-scenario']));

    expect(r.output).toContain('e2e allowlist has new entries: other-scenario');
  });

  it('stays quiet when the list is the same or shorter', () => {
    const r = run(base, allowlist('shorter.json', ['first-scenario']));

    expect(r.output).not.toContain('::warning');
    expect(r.status).toBe(0);
  });

  it('has nothing to compare when the base branch has no allowlist file yet', () => {
    const r = run(path.join(dir, 'none.json'), allowlist('first.json', ['first-scenario']));

    expect(r.output).toContain('nothing to compare');
    expect(r.output).not.toContain('::warning');
    expect(r.status).toBe(0);
  });

  it('warns instead of failing when it cannot read the head allowlist', () => {
    const r = run(base, path.join(dir, 'gone.json'));

    expect(r.output).toMatch(/::warning .*could not run/);
    expect(r.status).toBe(0);
  });
});
