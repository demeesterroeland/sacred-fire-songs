import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// `npm run docs:logbook` (#670): rebuild master-tasks / master-walkthrough / master-timetracking from the
// frozen history and docs/logbook/sessions/*.md. Spec: testing/bdd/features/docs/docs-fragments.feature.

const SCRIPT = resolve(__dirname, '../../../../scripts/docs/build-logbook.mjs');

const fragment = (title: string, date: string, hours: string) =>
  `# ${title}\n\n## Tasks\n\n- [x] ${title}\n\n## Walkthrough\n\nWalk ${title}.\n\n## Time\n\n| Date | Activity | Hours |\n| --- | --- | --- |\n| ${date} | **Work**: ${title}. | ${hours} |\n`;

let root: string;
const logbook = (name: string) => join(root, 'docs/logbook', name);
const run = (...args: string[]) => spawnSync('node', [SCRIPT, '--root', root, ...args], { encoding: 'utf8' });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'sfs-logbook-'));
  mkdirSync(join(root, 'docs/logbook/sessions'), { recursive: true });
  writeFileSync(logbook('master-tasks.md'), '# Tasks\n\n- [x] old\n');
  writeFileSync(logbook('master-walkthrough.md'), '# Walkthrough\n\nold\n');
  writeFileSync(
    logbook('master-timetracking.md'),
    '# Time\n\n| Date | A | Effort | Status |\n|--|--|--|--|\n| **Dec 25** | **x** | ~2.0 Hours | ✅ Completed |\n| **Total** | **y** | **~2.0 Hours** | |\n',
  );
  writeFileSync(logbook('sessions/2026-12-06-2-b.md'), fragment('Second', '2026-12-06', '1.5'));
  writeFileSync(logbook('sessions/2026-12-05-1-a.md'), fragment('First', '2026-12-05', '3.0'));
  writeFileSync(logbook('sessions/README.md'), '# Sessions\n\nNot a fragment.\n');
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('build-logbook.mjs', () => {
  it('writes the three masters: old history first, then every fragment in date order, README ignored', () => {
    const r = run();
    expect(r.status).toBe(0);
    const tasks = readFileSync(logbook('master-tasks.md'), 'utf8');
    expect(tasks.startsWith('# Tasks\n\n- [x] old\n')).toBe(true);
    expect(tasks.indexOf('(First)')).toBeGreaterThan(0);
    expect(tasks.indexOf('(Second)')).toBeGreaterThan(tasks.indexOf('(First)'));
    expect(tasks).not.toContain('Not a fragment');
    expect(readFileSync(logbook('master-timetracking.md'), 'utf8')).toContain('**~6.5 Hours**');
    expect(readFileSync(logbook('master-walkthrough.md'), 'utf8')).toContain('— Second');
  });

  it('gives the same output when run twice', () => {
    run();
    const first = ['master-tasks.md', 'master-walkthrough.md', 'master-timetracking.md'].map((n) => readFileSync(logbook(n), 'utf8'));
    run();
    const second = ['master-tasks.md', 'master-walkthrough.md', 'master-timetracking.md'].map((n) => readFileSync(logbook(n), 'utf8'));
    expect(second).toEqual(first);
  });

  it('--check fails and names the stale master without writing, and passes once rebuilt', () => {
    const before = readFileSync(logbook('master-tasks.md'), 'utf8');
    const stale = run('--check');
    expect(stale.status).toBe(1);
    expect(stale.stderr).toContain('master-tasks.md');
    expect(readFileSync(logbook('master-tasks.md'), 'utf8')).toBe(before);
    run();
    expect(run('--check').status).toBe(0);
  });

  it('stops with the file name when a fragment has no ## Time section', () => {
    writeFileSync(logbook('sessions/2026-12-07-3-c.md'), '# Broken\n\n## Tasks\n\n- x\n\n## Walkthrough\n\ny\n');
    const r = run();
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('2026-12-07-3-c.md');
    expect(r.stderr).toContain('## Time');
  });
});
