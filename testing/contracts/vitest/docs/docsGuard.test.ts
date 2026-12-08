import { describe, expect, it } from 'vitest';
import { checkDocsGuard, GENERATED_MASTERS } from '../../../../scripts/docs/lib/docsGuard.mjs';

// Guard (#670): a work branch writes fragments; it never edits the generated logbook masters or a version header.
// The CLI scripts/docs/check-docs-guard.mjs runs this over the files of a pull request.
// Spec: testing/bdd/features/docs/docs-fragments.feature.

const versionPatch = '@@ -1,4 +1,4 @@\n # Doc\n-**Version:** 2.73\n+**Version:** 2.74\n **Status:** Living Document\n';
const rowPatch = '@@ -170,3 +170,4 @@\n | **2.73** | Dec 5, 2026 | Old. |\n+| **2.74** | Dec 6, 2026 | New. |\n';

describe('checkDocsGuard', () => {
  it('names the three generated masters', () => {
    expect([...GENERATED_MASTERS].sort()).toEqual([
      'docs/logbook/master-tasks.md',
      'docs/logbook/master-timetracking.md',
      'docs/logbook/master-walkthrough.md',
    ]);
  });

  it.each(['docs/logbook/master-tasks.md', 'docs/logbook/master-walkthrough.md', 'docs/logbook/master-timetracking.md'])(
    'fails a work branch that edits %s',
    (filename) => {
      const r = checkDocsGuard({ head: 'feat/300-x', files: [{ filename, status: 'modified' }] });
      expect(r.ok).toBe(false);
      expect(r.errors[0]).toContain(filename);
      expect(r.errors[0]).toMatch(/docs\/logbook\/sessions/);
    },
  );

  it('fails a work branch that changes a version header of a docs file', () => {
    const r = checkDocsGuard({
      head: 'feat/300-x',
      files: [{ filename: 'docs/design/application-analysis&design.md', status: 'modified', patch: versionPatch, versioned: true }],
    });
    expect(r.ok).toBe(false);
    expect(r.errors[0]).toContain('application-analysis&design.md');
    expect(r.errors[0]).toMatch(/changelog\.d/);
  });

  it('fails a version header edit in the header comment of a SQL file', () => {
    const patch = '@@ -1,3 +1,3 @@\n /*\n- **Version:** 3.23\n+ **Version:** 3.24\n';
    const r = checkDocsGuard({ head: 'fix/1-y', files: [{ filename: 'docs/design/example.sql', status: 'modified', patch, versioned: true }] });
    expect(r.ok).toBe(false);
  });

  // #821: docs/design/db-schema.sql is generated from the migrations (npm run db:schema), so it has no version
  // header and needs no fragment. A fragment that still names it (a branch started before) is only a warning.
  it('warns, without failing, about a fragment for the generated db-schema.sql and names the command', () => {
    const r = checkDocsGuard({
      head: 'feat/300-x',
      files: [
        { filename: 'docs/design/changelog.d/300-x.md', status: 'added', patch: '@@ -0,0 +1,5 @@\n+---\n+file: docs/design/db-schema.sql\n+date: 2026-12-06\n+---\n+New column.\n' },
      ],
    });
    expect(r.ok).toBe(true);
    expect(r.errors).toEqual([]);
    expect(r.warnings).toHaveLength(1);
    expect(r.warnings[0]).toContain('docs/design/db-schema.sql is generated');
    expect(r.warnings[0]).toContain('npm run db:schema');
  });

  it('does not ask for a fragment when the generated db-schema.sql changes', () => {
    const r = checkDocsGuard({
      head: 'feat/300-x',
      files: [{ filename: 'docs/design/db-schema.sql', status: 'modified', patch: '@@ -1 +1,2 @@\n a\n+b\n', versioned: true }],
    });
    expect(r).toEqual({ ok: true, errors: [], warnings: [] });
  });

  it('accepts a new docs file with its first version header', () => {
    const patch = '@@ -0,0 +1,3 @@\n+# New\n+\n+**Version:** 1.0\n';
    const r = checkDocsGuard({ head: 'docs/new', files: [{ filename: 'docs/guides/new.md', status: 'added', patch, versioned: true }] });
    expect(r.ok).toBe(true);
    expect(r.warnings).toEqual([]);
  });

  it('accepts fragments: a session file, a changelog fragment and the doc change itself', () => {
    const r = checkDocsGuard({
      head: 'feat/300-x',
      files: [
        { filename: 'docs/logbook/sessions/2026-12-06-300-x.md', status: 'added' },
        { filename: 'docs/design/changelog.d/300-x.md', status: 'added', patch: '@@ -0,0 +1,5 @@\n+---\n+file: docs/design/application-analysis&design.md\n+date: 2026-12-06\n+---\n+Text.\n' },
        { filename: 'docs/design/application-analysis&design.md', status: 'modified', patch: '@@ -5,2 +5,3 @@\n a\n+b\n', versioned: true },
      ],
    });
    expect(r.ok).toBe(true);
    expect(r.warnings).toEqual([]);
  });

  it('fails a renamed versioned docs file that also edits the version header', () => {
    const r = checkDocsGuard({
      head: 'feat/300-x',
      files: [{ filename: 'docs/guides/renamed-guide.md', status: 'renamed', patch: versionPatch, versioned: true }],
    });
    expect(r.ok).toBe(false);
    expect(r.errors[0]).toContain('renamed-guide.md');
  });

  it('warns when a renamed versioned docs file has no changelog fragment for it', () => {
    const r = checkDocsGuard({
      head: 'feat/300-x',
      files: [{ filename: 'docs/guides/renamed-guide.md', status: 'renamed', patch: '@@ -1 +1,2 @@\n a\n+b\n', versioned: true }],
    });
    expect(r.ok).toBe(true);
    expect(r.warnings).toHaveLength(1);
    expect(r.warnings[0]).toContain('docs/guides/renamed-guide.md');
  });

  it('warns (does not fail) when a versioned docs file changes without a changelog fragment for it', () => {
    const r = checkDocsGuard({
      head: 'feat/300-x',
      files: [
        { filename: 'docs/guides/user-guide.md', status: 'modified', patch: '@@ -1 +1,2 @@\n a\n+b\n', versioned: true },
        { filename: 'docs/design/changelog.d/300-x.md', status: 'added', patch: '@@ -0,0 +1,4 @@\n+---\n+file: docs/design/application-analysis&design.md\n+date: 2026-12-06\n+---\n' },
      ],
    });
    expect(r.ok).toBe(true);
    expect(r.warnings).toHaveLength(1);
    expect(r.warnings[0]).toContain('docs/guides/user-guide.md');
  });

  it('does not warn for files that are not versioned, logbook sessions or a changelog row edit in a fragment-less new file', () => {
    const r = checkDocsGuard({
      head: 'feat/300-x',
      files: [
        { filename: 'docs/rehearsal-media-player-spec.md', status: 'modified', patch: '@@ -1 +1,2 @@\n a\n+b\n', versioned: false },
        { filename: 'docs/design/diagram.png', status: 'modified' },
        { filename: 'testing/bdd/features/songs/song.feature', status: 'modified' },
      ],
    });
    expect(r).toEqual({ ok: true, errors: [], warnings: [] });
  });

  it('fails a fragment that carries a version number', () => {
    const r = checkDocsGuard({
      head: 'feat/300-x',
      files: [{ filename: 'docs/design/changelog.d/300-x.md', status: 'added', patch: '@@ -0,0 +1,5 @@\n+---\n+file: docs/design/application-analysis&design.md\n+version: 3.24\n+date: 2026-12-06\n+---\n' }],
    });
    expect(r.ok).toBe(false);
    expect(r.errors[0]).toContain('changelog.d/300-x.md');
  });

  it.each(['chore/docs-release-2026-12-10', 'develop', 'main', 'release-please--branches--main'])('lets the release step %s regenerate masters and headers', (head) => {
    const r = checkDocsGuard({
      head,
      files: [
        { filename: 'docs/logbook/master-tasks.md', status: 'modified' },
        { filename: 'docs/design/application-analysis&design.md', status: 'modified', patch: versionPatch + rowPatch, versioned: true },
      ],
    });
    expect(r).toEqual({ ok: true, errors: [], warnings: [] });
  });
});

// Story fragments (#784): a NEW story row or progress bullet goes through docs/logbook/stories.d/; changing the
// line of an existing story stays in place.
describe('checkDocsGuard: story rows and progress bullets', () => {
  const EPICS = 'docs/logbook/epic&user stories.md';
  const check = (filename: string, patch: string, head = 'feat/300-x') => checkDocsGuard({ head, files: [{ filename, status: 'modified', patch }] });
  const storyWarnings = (r: { warnings: string[] }) => r.warnings.filter((w) => w.includes('stories.d'));

  it('warns about a new row in a story table and names the story', () => {
    const r = check(EPICS, '@@ -1,2 +1,3 @@\n | 6.1.42 | #768 | old |\n+| 6.1.43 | #770 | — | B | **[Implemented]** new | — |\n');
    expect(r.ok).toBe(true);
    expect(storyWarnings(r)).toHaveLength(1);
    expect(storyWarnings(r)[0]).toContain('6.1.43');
    expect(storyWarnings(r)[0]).toContain(EPICS);
  });

  it('accepts a status change of an existing row', () => {
    const r = check(EPICS, '@@ -1 +1 @@\n-| 6.1.41 | #621 | **[Planned]** logo |\n+| 6.1.41 | #621 | **[Implemented]** logo |\n');
    expect(storyWarnings(r)).toEqual([]);
  });

  it('exempts the docs release branch', () => {
    const r = check(EPICS, '@@ -1 +1,2 @@\n+| 6.1.43 | #770 | new |\n', 'chore/docs-release-2026-12-06');
    expect(r.warnings).toEqual([]);
  });

  const DESIGN = 'docs/design/application-analysis&design.md';

  it.each([
    '+* **Remembered sign-in mode (Story 6.1.43, #770):** a cookie.',
    '+  * **[x]** Story 3.6.12 a new admin story',
  ])('warns about a new progress bullet: %s', (line) => {
    const r = check(DESIGN, `@@ -1 +1,2 @@\n a\n${line}\n`);
    expect(r.ok).toBe(true);
    expect(storyWarnings(r)).toHaveLength(1);
    expect(storyWarnings(r)[0]).toContain(DESIGN);
  });

  it('accepts an edit of an existing bullet and prose that only mentions a story', () => {
    const r = check(
      DESIGN,
      '@@ -1,2 +1,3 @@\n-  * **[ ]** Story 3.6.7 export\n+  * **[x]** Story 3.6.7 export\n+* **Review page:** also reachable since Story 6.2.35 (#779).\n',
    );
    expect(storyWarnings(r)).toEqual([]);
  });
});

