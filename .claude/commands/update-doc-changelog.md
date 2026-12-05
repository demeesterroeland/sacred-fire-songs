Record a change to a versioned documentation file as a **changelog fragment**. Never bump the version, the date or the changelog table of the file itself on a work branch.

Target file: $ARGUMENTS

Why: the version number and the changelog rows are assigned once, when `develop` is promoted to `main` (`npm run docs:release`, see `docs/guides/development-workflow.md` §7). Two branches that both bump the same `**Version:**` header, or add a row at the same spot of the changelog table, conflict on every merge; two branches that add two different fragment files never do.

## Steps

### 1. Check the target is versioned
It has a `**Version:**` header in its first lines (`.md`, `.html` with the header in a comment, `.sql` with the header in the top comment). Files without one need no fragment. A **brand-new** docs file starts with `**Version:** 1.0`, `**Status:**`, `**Date:**` and a changelog table with a first row `1.0`; it needs no fragment.

### 2. Write the fragment
Create `docs/<area>/changelog.d/<issue>-<slug>.md` next to the area of the target file (`docs/design/changelog.d/`, `docs/guides/changelog.d/`, `docs/logbook/changelog.d/`, `docs/manual/changelog.d/`, …; create the folder if it does not exist):

```markdown
---
file: docs/design/application-analysis&design.md
date: 2026-12-05
---
Story 3.6.5 (#278): the users overview sorts by name and by number of songs. <what changed and why, one paragraph>
```

- `file:` is the repo-relative path of the target; repeat the line when one change applies to several files with the same description.
- `date:` is today, `YYYY-MM-DD`. **No `version:` line** (the release step refuses it).
- The description is the text of the changelog row (SQL: of the `(vX.Y: …)` header entry; it may not contain `*/`). Keep it one paragraph; Markdown is fine, a `|` is escaped for you.
- One fragment per change and target. If one PR changes a file twice in different ways, write two fragments (they get consecutive versions).

### 3. Leave the file's own header alone
Do not edit `**Version:**`, `**Date:**` or the changelog table. The release step writes them: for every fragment the next version of the file (minor + 1), the row (`| **2.74** | Dec 5, 2026 | … |`, newest-first or oldest-first like the existing table), and the header version and date once. Fragments are deleted afterwards.

### 4. Verify
`node scripts/docs/release-changelogs.mjs --dry-run` prints the version each target would get (`<file>: 2.73 → 2.74`) without writing anything. The `pr-policy` check warns when a versioned docs file changes without a fragment that targets it.
