import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// scripts/docs/release-stories.mjs (#784), part of `npm run docs:release`: a work branch adds
// docs/logbook/stories.d/<issue>-<slug>.md instead of appending to the two shared lists; the release folds the
// fragments into the story table and the design progress list. Spec: testing/bdd/features/docs/docs-fragments.feature.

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

describe('release-stories.mjs: a story described in another section', () => {
  // #852: stories 3.6.7 and 3.6.9 were described in their feature section, which blocked their first status line.
  it('still gets its bullet in the target section, and the description stays as it is', () => {
    const description = '* **Inviting the singer (Story 3.6.7, #674):** an e-mail.\n';
    write(DESIGN, `${DESIGN_DOC}\n### 6.14 Recordings\n${description}`);
    story('674-x.md', ['story: 3.6.7', 'issue: 674', 'section: Phase 3 & 4', 'progress: **[x]** Story 3.6.7 invite a singer']);
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    const [progress, rest] = read(DESIGN).split('## 5. Domain');
    expect(progress).toContain('  * **[x]** Story 3.6.6 open a user from the whole row\n\n  * **[x]** Story 3.6.7 invite a singer\n\n  * **[x]** Story 3.6.11');
    expect(rest).toContain(description);
  });
});

describe('release-stories.mjs: a bad fragment', () => {
  const ROW = ['story: 6.1.43', 'issue: 770', 'epic: 6.1', 'status: Implemented', 'title: T'];
  const BULLET = ['section: 6.12', 'progress: **New (Story 6.1.43, #770):** text.'];
  const without = (key: string, lines: string[]) => lines.filter((l) => !l.startsWith(`${key}:`));
  const using = (key: string, value: string, lines: string[]) => [...without(key, lines), `${key}: ${value}`];

  it.each([
    ['no story id', without('story', ROW), /story/],
    ['a story id that is no number', using('story', 'six', ROW), /story/],
    ['no issue', without('issue', ROW), /issue/],
    ['neither a row nor a bullet', ['story: 6.1.43', 'issue: 770'], /epic.*progress/],
    ['a row without a status', without('status', ROW), /status/],
    ['a row without a title', without('title', ROW), /title/],
    ['a story of another epic', using('epic', '6.2', ROW), /6\.1\.43.*6\.2/],
    ['an epic that does not exist', using('story', '9.9.1', using('epic', '9.9', ROW)), /Epic 9\.9/],
    ['a column the table does not have', [...ROW, 'priority: B'], /priority/],
    ['a story that already has a row', using('story', '6.1.42', ROW), /6\.1\.42.*already/],
    ['a bullet without a section', [...ROW, BULLET[1]], /section/],
    ['a section without a bullet', [...ROW, BULLET[0]], /progress/],
    ['a section that does not exist', [...ROW, 'section: 6.99', BULLET[1]], /6\.99/],
    ['a section name that matches two headings', [...ROW, 'section: 6', BULLET[1]], /two|more than one/],
    ['a story that already has a bullet', [...without('story', ROW), 'story: 3.6.6', 'epic: 3.6', 'section: Phase 3 & 4', 'progress: **[x]** Story 3.6.6 again'].filter((l) => !/^(epic|status|title):/.test(l)), /3\.6\.6.*already/],
    ['a bullet that does not name its story', [...ROW, BULLET[0], 'progress: **New:** text.'], /Story 6\.1\.43/],
    ['an unreadable front matter line', [...ROW, 'just text'], /just text/],
    ['the same key twice', [...ROW, 'title: again'], /title.*twice/],
  ])('is refused by name and changes nothing: %s', (_, frontMatter, message) => {
    write(DESIGN, `${DESIGN_DOC}\n### 6 first\n* a\n\n### 6 second\n* b\n`);
    const design = read(DESIGN);
    story('771-good.md', ['story: 6.1.50', 'issue: 771', 'epic: 6.1', 'status: Implemented', 'title: Good', 'section: 6.13', 'progress: **Good (Story 6.1.50, #771):** ok.']);
    story('770-bad.md', frontMatter);
    const r = run();
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('770-bad.md');
    expect(r.stderr).toMatch(message);
    expect(read(EPICS)).toBe(EPIC_DOC);
    expect(read(DESIGN)).toBe(design);
  });
});


describe('release-stories.mjs: the fragments', () => {
  const good = () => story('770-x.md', ['story: 6.1.43', 'issue: 770', 'epic: 6.1', 'status: Implemented', 'title: T']);

  it('are deleted once folded, the README stays, and a second run changes nothing', () => {
    good();
    expect(run().status).toBe(0);
    expect(existsSync(join(root, 'docs/logbook/stories.d/770-x.md'))).toBe(false);
    expect(existsSync(join(root, 'docs/logbook/stories.d/README.md'))).toBe(true);
    const after = read(EPICS);
    const again = run();
    expect(again.status, again.stderr).toBe(0);
    expect(again.stdout).toMatch(/no pending/i);
    expect(read(EPICS)).toBe(after);
  });
});

describe('release-stories.mjs --check', () => {
  it('lists the pending fragments, exits 1 and writes nothing', () => {
    story('770-x.md', ['story: 6.1.43', 'issue: 770', 'epic: 6.1', 'status: Implemented', 'title: T']);
    const r = run('--check');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Pending story fragments');
    expect(r.stderr).toContain('docs/logbook/stories.d/770-x.md');
    expect(read(EPICS)).toBe(EPIC_DOC);
    expect(existsSync(join(root, 'docs/logbook/stories.d/770-x.md'))).toBe(true);
  });

  it('passes when nothing is pending, also without a stories.d folder', () => {
    expect(run('--check').status).toBe(0);
    rmSync(join(root, 'docs/logbook/stories.d'), { recursive: true });
    const r = run('--check');
    expect(r.status, r.stderr).toBe(0);
  });
});

describe('release-stories.mjs: a "|" in the text', () => {
  it('is escaped in a table cell and left alone in a bullet', () => {
    story('770-x.md', ['story: 6.1.43', 'issue: 770', 'epic: 6.1', 'status: Implemented', 'title: Mode `a | b`', 'section: 6.13', 'progress: **Mode (Story 6.1.43, #770):** `a | b`.']);
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    expect(read(EPICS)).toContain('**[Implemented]** Mode `a \\| b` |');
    expect(read(DESIGN)).toContain('* **Mode (Story 6.1.43, #770):** `a | b`.\n');
  });
});

describe('release-stories.mjs: a compact list', () => {
  it('gets a blank line on both sides of a bullet placed before a later story', () => {
    write(DESIGN, '### 6.12 Gate\n* **One (Story 6.1.1, #1):** a.\n* **Nine (Story 6.1.90, #9):** b.\n');
    story('770-x.md', ['story: 6.1.43', 'issue: 770', 'section: 6.12', 'progress: **New (Story 6.1.43, #770):** n.']);
    const r = run();
    expect(r.status, r.stderr).toBe(0);
    expect(read(DESIGN)).toBe('### 6.12 Gate\n* **One (Story 6.1.1, #1):** a.\n\n* **New (Story 6.1.43, #770):** n.\n\n* **Nine (Story 6.1.90, #9):** b.\n');
  });
});
