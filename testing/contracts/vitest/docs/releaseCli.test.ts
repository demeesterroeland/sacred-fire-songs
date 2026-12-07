import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// `npm run docs:release` as a whole: a preview never writes. npm appends the options of `npm run x -- <options>` to the
// end of the script line, so with a chain of commands `--dry-run` reached only the last one and the rest really released.

const REPO = resolve(__dirname, '../../../..');
const EPICS = 'docs/logbook/epic&user stories.md';
const DESIGN = 'docs/design/application-analysis&design.md';
const HEADER = '**Version:** 2.1\n**Date:** Dec 1, 2026\n\n| Version | Date | Description of Changes |\n| ----- | ----- | ----- |\n| **2.1** | Dec 1, 2026 | Base. |\n\n';

let root: string;
const write = (rel: string, content: string) => {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), content);
};

/** Every file under docs/ with its content. */
function docs(): Record<string, string> {
  const files: Record<string, string> = {};
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else files[relative(root, path)] = readFileSync(path, 'utf8');
    }
  };
  walk(join(root, 'docs'));
  return files;
}

function release(...args: string[]) {
  // The test run itself may have been started by npm: its npm_config_* must not decide the outcome.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.toLowerCase().startsWith('npm_'))) as NodeJS.ProcessEnv;
  return spawnSync('npm', ['run', '--silent', 'docs:release', ...args], { cwd: root, env, encoding: 'utf8' });
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'sfs-docs-release-'));
  cpSync(join(REPO, 'scripts/docs'), join(root, 'scripts/docs'), { recursive: true });
  cpSync(join(REPO, 'package.json'), join(root, 'package.json'));
  write(EPICS, `${HEADER}### Epic 6.1: UX\n\n| Story | Issue | Title |\n|---|---|---|\n| 6.1.1 | #1 | **[Implemented]** First |\n\nAfter.\n`);
  write(DESIGN, `${HEADER}### 6.12 Gate\n* **First (Story 6.1.1, #1):** one.\n\n### 6.13 Next\n`);
  for (const f of ['master-tasks.md', 'master-walkthrough.md', 'master-timetracking.md']) write(`docs/logbook/${f}`, '# M\n');
  write('docs/logbook/stories.d/102-x.md', '---\nstory: 6.1.2\nissue: 102\nepic: 6.1\nstatus: Implemented\ntitle: Second\nsection: 6.12\nprogress: **Part (Story 6.1.2, #102):** text.\n---\n');
  write('docs/logbook/changelog.d/102-x.md', `---\nfile: ${EPICS}\ndate: 2026-12-06\n---\nStory 6.1.2 (#102).\n`);
  write(
    'docs/logbook/sessions/2026-12-06-102-x.md',
    '# Second\n\n## Tasks\n\n- [x] Second\n\n## Walkthrough\n\nWalk.\n\n## Time\n\n| Date | Activity | Hours |\n| --- | --- | --- |\n| 2026-12-06 | **Work**: second. | 1.0 |\n',
  );
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('npm run docs:release', () => {
  it('-- --dry-run shows what each step would do and writes nothing', () => {
    const before = docs();
    const run = release('--', '--dry-run');
    expect(docs()).toEqual(before);
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout).toContain('docs/logbook/stories.d/102-x.md');
    expect(run.stdout).toContain(`${EPICS}: 2.1 → 2.2`);
    expect(run.stdout).toContain('master-tasks.md');
    expect(run.stdout).toContain('Dry run: nothing was written.');
  });

  it('--dry-run without the -- is a dry run as well: npm keeps that option for itself', () => {
    const before = docs();
    const run = release('--dry-run');
    expect(docs()).toEqual(before);
    expect(run.stdout).toContain('Dry run: nothing was written.');
  });

  it.each(['--check', '--dryrun'])('refuses the unknown option %s before anything is written', (option) => {
    const before = docs();
    const run = release('--', option);
    expect(docs()).toEqual(before);
    expect(run.status).toBe(1);
    expect(run.stderr).toContain(`Unknown option: ${option}`);
  });

  it('writes nothing when a session file is invalid: every step is checked before the first one writes', () => {
    write('docs/logbook/sessions/2026-12-06-103-bad.md', 'no title\n');
    const before = docs();
    const run = release();
    expect(docs()).toEqual(before);
    expect(run.status).toBe(1);
    expect(run.stderr).toContain('2026-12-06-103-bad.md');
  });
});
