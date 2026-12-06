import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// scripts/docs/release-stories.mjs (#784), part of `npm run docs:release`: a work branch adds
// docs/logbook/stories.d/<issue>-<slug>.md instead of appending to the two shared lists; the release folds the
// fragments into the story table and the design progress list. Spec: testing/bdd/features/docs-fragments.feature.

const SCRIPT = resolve(__dirname, '../../../../scripts/docs/release-stories.mjs');
const EPICS = 'docs/logbook/epic&user stories.md';

const EPIC_DOC = [
  '# Epics',
  '',
  '### Epic 6.1: UX & Design Rework',
  '',
  '| Group | Issue | Theme |',
  '|---|---|---|',
  '| G1 | #375 | Groups. |',
  '',
  '| Story | Issue | Code | Pri | Title | Blocked by |',
  '|---|---|---|---|---|---|',
  '| 6.1.42 | #768 | — | A | **[Implemented]** As a user, I want a toggle | — |',
  '',
  'Priority **A** = quick wins.',
  '',
  '### Epic 6.2: Songbook',
  '',
  '| Story | Issue | Code | Pri | Title | Blocked by |',
  '|---|---|---|---|---|---|',
  '| 6.2.35 | #779 | — | B | **[Implemented]** Sidebar | — |',
  '',
].join('\n');

const ROW_42 = '| 6.1.42 | #768 | — | A | **[Implemented]** As a user, I want a toggle | — |\n';

const DESIGN = 'docs/design/application-analysis&design.md';

const DESIGN_DOC = [
  '# Design',
  '',
  '### Phase 3 & 4 (Future)',
  '* **[~]** Administrative Management (Epic 3.6): one status line per story below.',
  '',
  '  * **[x]** Story 3.6.6 open a user from the whole row',
  '',
  '  * **[x]** Story 3.6.11 regenerate a one-time password',
  '',
  '## 5. Domain',
  '',
  '### 6.12 GuestGate (Story 6.1.26)',
  '* **One pattern:** `GuestGate`.',
  '* **Tests:** `guestGate.test.ts`.',
  '',
  '### 6.13 Mini Player',
  '* **Gating:** only after play.',
  '',
].join('\n');

let root: string;
const write = (rel: string, content: string) => {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), content);
};
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');
const run = (...args: string[]) => spawnSync('node', [SCRIPT, '--root', root, ...args], { encoding: 'utf8' });
const story = (name: string, frontMatter: string[]) => write(`docs/logbook/stories.d/${name}`, `---\n${frontMatter.join('\n')}\n---\n`);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'sfs-stories-'));
  write(EPICS, EPIC_DOC);
  write(DESIGN, DESIGN_DOC);
  write('docs/logbook/stories.d/README.md', '# Not a fragment\n');
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('release-stories.mjs: story table', () => {
  it('appends the row to the story table of its epic, with the status in the title cell', () => {
    story('770-x.md', ['story: 6.1.43', 'issue: 770', 'epic: 6.1', 'status: Implemented', 'pri: B', 'title: As a user, I want my sign-in mode remembered']);
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    expect(read(EPICS)).toBe(EPIC_DOC.replace(ROW_42, `${ROW_42}| 6.1.43 | #770 | — | B | **[Implemented]** As a user, I want my sign-in mode remembered | — |\n`));
  });

  it('writes the status into the Status column when the table has one (Epic 5.1)', () => {
    const rows = '| Story | Issue | Title | Plan phase | Status |\n|---|---|---|---|---|\n| 5.1.14 | #301 | Dress rehearsal | 5 | [Planned] |\n';
    write(EPICS, `### Epic 5.1: Gitflow\n\n${rows}`);
    story('900-x.md', ['story: 5.1.15', 'issue: #900', 'epic: 5.1', 'status: Implemented', 'plan-phase: 5', 'title: Nightly run']);
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    expect(read(EPICS)).toBe(`### Epic 5.1: Gitflow\n\n${rows}| 5.1.15 | #900 | Nightly run | 5 | [Implemented] |\n`);
  });

  it('places the rows in story-id order, whatever the file names say', () => {
    const row = (id: string, issue: string) => story(`${issue}-x.md`, [`story: ${id}`, `issue: ${issue}`, 'epic: 6.1', 'status: Implemented', `title: Story ${id}`]);
    row('6.1.100', '800');
    row('6.1.43', '801');
    row('6.1.9', '802');
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    const ids = [...read(EPICS).split('### Epic 6.2')[0].matchAll(/^\| (\d+\.\d+\.\d+) \|/gm)].map((m) => m[1]);
    expect(ids).toEqual(['6.1.9', '6.1.42', '6.1.43', '6.1.100']);
  });
});

describe('release-stories.mjs: design progress list', () => {
  it('adds the bullet at the end of the list of its section, after a blank line', () => {
    story('770-x.md', ['story: 6.1.43', 'issue: 770', 'section: 6.12', 'progress: **Remembered sign-in mode (Story 6.1.43, #770):** a cookie.']);
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    expect(read(DESIGN)).toBe(
      DESIGN_DOC.replace('* **Tests:** `guestGate.test.ts`.\n', '* **Tests:** `guestGate.test.ts`.\n\n* **Remembered sign-in mode (Story 6.1.43, #770):** a cookie.\n'),
    );
    expect(read(EPICS)).toBe(EPIC_DOC);
  });

  it('places bullets in story-id order, indented like their list, a blank line between them', () => {
    const bullet = (id: string, issue: string) => story(`${issue}-x.md`, [`story: ${id}`, `issue: ${issue}`, 'section: Phase 3 & 4', `progress: **[x]** Story ${id} new`]);
    bullet('3.6.12', '900');
    bullet('3.6.7', '901');
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    expect(read(DESIGN)).toContain(
      [
        '  * **[x]** Story 3.6.6 open a user from the whole row',
        '',
        '  * **[x]** Story 3.6.7 new',
        '',
        '  * **[x]** Story 3.6.11 regenerate a one-time password',
        '',
        '  * **[x]** Story 3.6.12 new',
        '',
        '## 5. Domain',
      ].join('\n'),
    );
  });

  it('goes after the whole last bullet, its nested lines included, at the level of the list', () => {
    write(DESIGN, '### 6.5 Languages\n* **Locales:** eight.\n  * `en`\n  continued text\n\nA closing paragraph.\n');
    story('770-x.md', ['story: 6.1.43', 'issue: 770', 'section: 6.5', 'progress: **New (Story 6.1.43, #770):** text.']);
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    expect(read(DESIGN)).toBe('### 6.5 Languages\n* **Locales:** eight.\n  * `en`\n  continued text\n\n* **New (Story 6.1.43, #770):** text.\n\nA closing paragraph.\n');
  });
});
