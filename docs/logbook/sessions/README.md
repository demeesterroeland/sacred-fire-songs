# Logbook session fragments

**Version:** 1.1
**Status:** Living Document
**Date:** Dec 6, 2026

## Changelog

| Version | Date | Description of Changes |
| ----- | ----- | ----- |
| **1.0** | Dec 5, 2026 | First version (#670): one file per session instead of editing the three `master-*.md` files. |
| **1.1** | Dec 6, 2026 | #784: points to `docs/logbook/stories.d/` for new story table rows and design progress bullets, folded in by `npm run docs:release`. |

## Why

Parallel sessions (threads, agents, worktrees) used to append to the same end of `master-tasks.md`, `master-walkthrough.md` and `master-timetracking.md` and to rewrite the running **Total**, so the second branch to merge always had a conflict. Now every session writes **one new file here** and never edits the masters. Two branches add two different files, so git merges them without help.

## One file per session

`docs/logbook/sessions/YYYY-MM-DD-<issue>-<slug>.md`, for example `2026-12-05-670-docs-fragments.md` (the date of the session, the GitHub issue number, a short kebab-case slug). Create it with `/sync-artifacts` before the PR; commit it on the work branch. Use the template below; the three `##` sections are required, in this order.

```markdown
# Story 3.6.4, #277: admin changes a user's role

## Tasks

- [x] Feature file and failing tests first
- [x] Migration, server action, UI, 8-locale i18n
- [ ] CI green, owner review and merge

## Walkthrough

What was built and why, the decisions, the assumptions the owner has to confirm. Plain text, no screenshots.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-05 | **Feature/Admin (Story 3.6.4, #277)**: what the hours went into. (estimate) | 3.0 |
```

- The `# title` becomes the session heading in `master-tasks.md` (`## Session December 5, 2026 (<title>)`) and `master-walkthrough.md`.
- One row per piece of work in `## Time`: ISO date, activity (Markdown allowed, no `|`), hours as a plain number (`0.75`).
- Never edit `master-tasks.md`, `master-walkthrough.md` or `master-timetracking.md` on a work branch. They are **frozen history + a marker line + a generated block**.

## New stories

A new story does not append to the story table or the design progress list either: add `docs/logbook/stories.d/<issue>-<slug>.md` (see its README). `npm run docs:release` writes the table row and the progress bullet.

## The masters are generated

`npm run docs:logbook` (`scripts/docs/build-logbook.mjs`) rebuilds everything below the marker line `<!-- logbook:generated-below … -->` of the three masters from the fragments in this folder, in date order (then file name), and writes the time total (history 310.8 hours plus all fragment rows). It is deterministic: running it twice gives the same files. `npm run docs:logbook -- --check` exits 1 when a master is out of date.

The build runs once per release, together with the changelog versions: `npm run docs:release` on a `chore/docs-release-<date>` branch, merged into `develop` before `scripts/cicd/develop2main.sh` promotes it (see `docs/guides/development-workflow.md`). The history above the marker is frozen (`testing/unit/tests/docs/logbookMigration.test.ts` checks its hash); the old **Total** row of the time table is derived data and was replaced by the generated one.
