import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Proof (#670): two work branches from the same develop commit that each update a story status, add a
// changelog fragment and add a logbook session file merge one after the other without a conflict in docs/,
// whatever the order, and the generated result is the same. Real git, throw-away repositories.
// Spec: testing/bdd/features/docs/docs-fragments.feature (@unit).

const REPO = resolve(__dirname, '../../../..');
const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.invalid',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
};

const EPIC = [
  '# Epics',
  '',
  '**Version:** 2.1',
  '**Date:** Dec 1, 2026',
  '',
  '## Changelog',
  '',
  '| Version | Date | Description of Changes |',
  '| ----- | ----- | ----- |',
  '| **2.1** | Dec 1, 2026 | Base. |',
  '',
  '### Epic 3.6',
  '',
  '**Story 3.6.1: [Planned]** (#1) first story.',
  '',
  'Acceptance criteria of 3.6.1.',
  '',
  '**Story 3.6.2: [Planned]** (#2) second story.',
  '',
  'Acceptance criteria of 3.6.2.',
  '',
].join('\n');

const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, env: GIT_ENV, encoding: 'utf8' });
const tryMerge = (cwd: string, branch: string) => spawnSync('git', ['merge', '--no-ff', '-m', `merge ${branch}`, branch], { cwd, env: GIT_ENV, encoding: 'utf8' });
const write = (cwd: string, rel: string, content: string) => {
  mkdirSync(dirname(join(cwd, rel)), { recursive: true });
  writeFileSync(join(cwd, rel), content);
};
const read = (cwd: string, rel: string) => readFileSync(join(cwd, rel), 'utf8');
const node = (cwd: string, script: string) => execFileSync('node', [script], { cwd, env: GIT_ENV, encoding: 'utf8' });

function sessionFragment(title: string, date: string, hours: string) {
  return `# ${title}\n\n## Tasks\n\n- [x] ${title}\n\n## Walkthrough\n\nWalk ${title}.\n\n## Time\n\n| Date | Activity | Hours |\n| --- | --- | --- |\n| ${date} | **Work**: ${title}. | ${hours} |\n`;
}
const changelogFragment = (date: string, text: string) => `---\nfile: docs/logbook/epic&user stories.md\ndate: ${date}\n---\n${text}\n`;

let tmp: string;
let origin: string;

function workBranch(cwd: string, name: string, story: string, issue: string, date: string, hours: string) {
  git(cwd, 'switch', '-q', '-c', name, 'develop');
  const epic = read(cwd, 'docs/logbook/epic&user stories.md').replace(`**Story ${story}: [Planned]**`, `**Story ${story}: [Implemented]**`);
  write(cwd, 'docs/logbook/epic&user stories.md', epic);
  write(cwd, `docs/logbook/changelog.d/${issue}-story.md`, changelogFragment(date, `Story ${story} (#${issue}) implemented.`));
  write(cwd, `docs/logbook/sessions/${date}-${issue}-story.md`, sessionFragment(`Story ${story}, #${issue}`, date, hours));
  git(cwd, 'add', '-A');
  git(cwd, 'commit', '-q', '-m', `feat: story ${story}`);
  git(cwd, 'switch', '-q', 'develop');
}

function setup(name: string): string {
  const cwd = join(tmp, name);
  git(tmp, 'clone', '-q', origin, cwd);
  git(cwd, 'switch', '-q', 'develop');
  return cwd;
}

beforeAll(() => {
  tmp = mkdtempSync(join(tmpdir(), 'sfs-parallel-'));
  origin = join(tmp, 'origin');
  mkdirSync(origin);
  git(origin, 'init', '-q', '-b', 'develop');
  cpSync(join(REPO, 'scripts/docs'), join(origin, 'scripts/docs'), { recursive: true });
  write(origin, 'docs/logbook/epic&user stories.md', EPIC);
  write(origin, 'docs/logbook/master-tasks.md', '# Tasks\n\n- [x] old\n');
  write(origin, 'docs/logbook/master-walkthrough.md', '# Walkthrough\n\nold\n');
  write(origin, 'docs/logbook/master-timetracking.md', '# Time\n\n| Date | A | Effort | Status |\n|--|--|--|--|\n| **Dec 25** | **x** | ~2.0 Hours | ✅ Completed |\n| **Total** | **y** | **~2.0 Hours** | |\n');
  write(origin, 'docs/logbook/sessions/README.md', '# Sessions\n');
  write(origin, 'docs/logbook/changelog.d/README.md', '# Fragments\n');
  git(origin, 'add', '-A');
  git(origin, 'commit', '-q', '-m', 'base');
});

afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe('two parallel work branches', () => {
  function clonePair(name: string) {
    const cwd = setup(name);
    const base = git(cwd, 'rev-parse', 'develop').trim();
    workBranch(cwd, 'work-a', '3.6.1', '101', '2026-12-05', '3.0');
    git(cwd, 'switch', '-q', 'develop');
    git(cwd, 'reset', '-q', '--hard', base);
    workBranch(cwd, 'work-b', '3.6.2', '102', '2026-12-06', '4.0');
    return cwd;
  }

  it('merge into develop one after the other without a conflict in docs/', () => {
    const cwd = clonePair('ab');
    expect(tryMerge(cwd, 'work-a').status).toBe(0);
    const second = tryMerge(cwd, 'work-b');
    expect(second.status, second.stdout + second.stderr).toBe(0);
    const epic = read(cwd, 'docs/logbook/epic&user stories.md');
    expect(epic).toContain('**Story 3.6.1: [Implemented]**');
    expect(epic).toContain('**Story 3.6.2: [Implemented]**');
    expect(epic).not.toMatch(/^(<<<<<<<|>>>>>>>)/m);
    expect(git(cwd, 'ls-files', 'docs/logbook/sessions')).toContain('2026-12-05-101-story.md');
    expect(git(cwd, 'ls-files', 'docs/logbook/sessions')).toContain('2026-12-06-102-story.md');
  });

  it('gives the same generated masters and versions whichever branch merges first', () => {
    const results = [['work-a', 'work-b'], ['work-b', 'work-a']].map(([first, second], i) => {
      const cwd = clonePair(`order-${i}`);
      expect(tryMerge(cwd, first).status).toBe(0);
      expect(tryMerge(cwd, second).status).toBe(0);
      node(cwd, 'scripts/docs/release-changelogs.mjs');
      node(cwd, 'scripts/docs/build-logbook.mjs');
      return ['docs/logbook/epic&user stories.md', 'docs/logbook/master-tasks.md', 'docs/logbook/master-walkthrough.md', 'docs/logbook/master-timetracking.md'].map((f) => read(cwd, f));
    });
    expect(results[1]).toEqual(results[0]);
    const [epic, tasks, , time] = results[0];
    expect(epic).toContain('**Version:** 2.3\n');
    expect(epic).toContain('| **2.2** | Dec 5, 2026 | Story 3.6.1 (#101) implemented. |\n| **2.3** | Dec 6, 2026 | Story 3.6.2 (#102) implemented. |');
    expect(tasks.indexOf('Story 3.6.1, #101')).toBeLessThan(tasks.indexOf('Story 3.6.2, #102'));
    expect(time).toContain('**~9.0 Hours**');
  });

  it('control: the old way (both branches bump the version header) does conflict', () => {
    const cwd = setup('control');
    const base = git(cwd, 'rev-parse', 'develop').trim();
    for (const [branch, version] of [['old-a', '2.2'], ['old-b', '2.2']]) {
      git(cwd, 'switch', '-q', '-c', branch, base);
      write(cwd, 'docs/logbook/epic&user stories.md', read(cwd, 'docs/logbook/epic&user stories.md').replace('**Version:** 2.1', `**Version:** ${version}`).replace('| **2.1** | Dec 1, 2026 | Base. |', `| **2.1** | Dec 1, 2026 | Base. |\n| **${version}** | Dec 5, 2026 | ${branch} |`));
      git(cwd, 'commit', '-q', '-am', branch);
    }
    git(cwd, 'switch', '-q', 'old-a');
    expect(tryMerge(cwd, 'old-b').status).not.toBe(0);
  });

  it('control: two status rows on adjacent lines would conflict, which is why each story status sits on its own header line with text between', () => {
    const cwd = setup('adjacent');
    write(cwd, 'rows.md', '| 3.6.1 | #1 | Planned |\n| 3.6.2 | #2 | Planned |\n');
    git(cwd, 'add', '-A');
    git(cwd, 'commit', '-q', '-m', 'rows');
    const rowsBase = git(cwd, 'rev-parse', 'HEAD').trim();
    for (const [branch, row] of [['row-a', '3.6.1'], ['row-b', '3.6.2']]) {
      git(cwd, 'switch', '-q', '-c', branch, rowsBase);
      write(cwd, 'rows.md', read(cwd, 'rows.md').replace(`| ${row} |`, `| ${row} (done) |`));
      git(cwd, 'commit', '-q', '-am', branch);
    }
    git(cwd, 'switch', '-q', 'row-a');
    expect(tryMerge(cwd, 'row-b').status).not.toBe(0);
  });
});

// Story fragments (#784): two story PRs of the same epic used to append a row to the same table and a bullet to
// the same list. Now each adds one file in docs/logbook/stories.d/ and `npm run docs:release` folds them in.
describe('two parallel story branches', () => {
  const EPICS = 'docs/logbook/epic&user stories.md';
  const DESIGN = 'docs/design/application-analysis&design.md';
  const epics = '### Epic 6.1: UX\n\n| Story | Issue | Title |\n|---|---|---|\n| 6.1.1 | #1 | **[Implemented]** First |\n\nAfter the table.\n';
  const design = '### 6.12 Gate\n* **First (Story 6.1.1, #1):** one.\n\n### 6.13 Next\n';
  const storyFile = (id: string, issue: string) =>
    `---\nstory: ${id}\nissue: ${issue}\nepic: 6.1\nstatus: Implemented\ntitle: Story ${id}\nsection: 6.12\nprogress: **Part (Story ${id}, #${issue}):** text.\n---\n`;

  it('merge without a conflict, and npm run docs:release folds both in story-id order', () => {
    const cwd = join(tmp, 'stories');
    mkdirSync(cwd);
    git(cwd, 'init', '-q', '-b', 'develop');
    cpSync(join(REPO, 'scripts/docs'), join(cwd, 'scripts/docs'), { recursive: true });
    cpSync(join(REPO, 'package.json'), join(cwd, 'package.json'));
    write(cwd, EPICS, epics);
    write(cwd, DESIGN, design);
    write(cwd, 'docs/logbook/stories.d/README.md', '# Story fragments\n');
    for (const f of ['master-tasks.md', 'master-walkthrough.md', 'master-timetracking.md']) write(cwd, `docs/logbook/${f}`, '# M\n');
    git(cwd, 'add', '-A');
    git(cwd, 'commit', '-q', '-m', 'base');
    for (const [branch, id, issue] of [['story-b', '6.1.3', '103'], ['story-a', '6.1.2', '102']]) {
      git(cwd, 'switch', '-q', '-c', branch, 'develop');
      write(cwd, `docs/logbook/stories.d/${issue}-x.md`, storyFile(id, issue));
      git(cwd, 'add', '-A');
      git(cwd, 'commit', '-q', '-m', branch);
    }
    git(cwd, 'switch', '-q', 'develop');
    expect(tryMerge(cwd, 'story-b').status).toBe(0);
    const second = tryMerge(cwd, 'story-a');
    expect(second.status, second.stdout + second.stderr).toBe(0);

    execFileSync('npm', ['run', '--silent', 'docs:release'], { cwd, env: GIT_ENV, encoding: 'utf8' });

    expect(read(cwd, EPICS)).toBe(epics.replace('First |\n', 'First |\n| 6.1.2 | #102 | **[Implemented]** Story 6.1.2 |\n| 6.1.3 | #103 | **[Implemented]** Story 6.1.3 |\n'));
    expect(read(cwd, DESIGN)).toBe(
      design.replace('one.\n', 'one.\n\n* **Part (Story 6.1.2, #102):** text.\n\n* **Part (Story 6.1.3, #103):** text.\n'),
    );
    expect(git(cwd, 'status', '--porcelain', 'docs/logbook/stories.d')).toMatch(/D docs\/logbook\/stories\.d\/102-x\.md\n.*D docs\/logbook\/stories\.d\/103-x\.md/);
  });

  // #791: a bad changelog fragment must stop the release before any step writes.
  it('npm run docs:release writes nothing when a changelog fragment is invalid', () => {
    const cwd = join(tmp, 'bad-changelog');
    mkdirSync(cwd);
    cpSync(join(REPO, 'scripts/docs'), join(cwd, 'scripts/docs'), { recursive: true });
    cpSync(join(REPO, 'package.json'), join(cwd, 'package.json'));
    write(cwd, EPICS, epics);
    write(cwd, DESIGN, design);
    write(cwd, 'docs/logbook/stories.d/102-x.md', storyFile('6.1.2', '102'));
    write(cwd, 'docs/logbook/changelog.d/102-bad.md', 'file: docs/logbook/epic&user stories.md\ndate: 2026-12-06\nno front matter\n');

    const run = spawnSync('npm', ['run', '--silent', 'docs:release'], { cwd, env: GIT_ENV, encoding: 'utf8' });

    expect(run.status).not.toBe(0);
    expect(read(cwd, EPICS)).toBe(epics);
    expect(read(cwd, DESIGN)).toBe(design);
    expect(read(cwd, 'docs/logbook/stories.d/102-x.md')).toBe(storyFile('6.1.2', '102'));
  });
});
