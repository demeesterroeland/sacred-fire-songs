# Story fragments

**Version:** 1.1
**Status:** Living Document
**Date:** Dec 7, 2026

## Changelog

| Version | Date | Description of Changes |
| ----- | ----- | ----- |
| **1.0** | Dec 6, 2026 | First version (#784): new story rows and design progress bullets come from one file per story. |
| **1.1** | Dec 7, 2026 | "What the release does" (#852): an existing bullet stops the release only when it is in the section the fragment targets; a description of the story in another section does not. |

## Why

Two story PRs that run in parallel used to append a row to the same story table of `docs/logbook/epic&user stories.md` and a progress bullet at the same spot of `docs/design/application-analysis&design.md`, so the second one to merge always had a conflict. Now a work branch **adds one file here** and leaves both lists alone; `npm run docs:release` folds the files in.

Only **new** rows and bullets go through a fragment. A status change of an existing story stays in place: edit its own line.

## One file per story

`docs/logbook/stories.d/<issue>-<slug>.md`, for example `770-remember-login-mode.md`. The file is a front matter block, one `key: value` per line (a value stays on its line):

```markdown
---
story: 6.1.43
issue: 770
epic: 6.1
status: Implemented
pri: B
title: As a user who signs in with a password, I want the sign-in page to remember my mode so that I land there directly
section: 6.12
progress: **Remembered sign-in mode (Story 6.1.43, #770):** `/auth/login` stores the mode in a cookie.
---
```

| Key | Meaning |
| ----- | ----- |
| `story:` | The story id. Required. |
| `issue:` | The GitHub issue number, or `—` when there is none. Required. |
| `epic:` | Adds a row to the story table under `### Epic <id>:`. Leave it out for an epic without a story table (for example 3.6). |
| `status:` | Required with `epic:`. Written as `**[status]**` before the title, or as `[status]` in a `Status` column. |
| `title:` | Required with `epic:`. The Title cell. |
| other columns | One key per column header of that table, in lower case with `-` for spaces: `code:`, `pri:`, `blocked-by:`, `group:`, `release:`, `plan-phase:`. A column you leave out gets `—`. |
| `section:` | The heading of the design document that gets the bullet: its number (`6.12`) or the start of its text (`Phase 3 & 4`). When two headings match, write more of it (`6.14 Song action bar`). |
| `progress:` | The bullet text without the leading `*`. It names the story in its bold label (`**Name (Story 6.1.43, #770):**`) or in a status line (`**[x]** Story 3.6.12 …`). Goes together with `section:`. |

Give `epic:`, or `section:` with `progress:`, or both.

Still add a changelog fragment (`/update-doc-changelog`) for each of the two documents the story changes; it can be in the same PR although the document itself is not edited.

## What the release does

`npm run docs:release` first runs `scripts/docs/release-stories.mjs`:

- every row goes into the story table of its epic, every bullet at the end of the list of its section, in story-id order (before an existing entry with a higher story id);
- a blank line separates a new bullet from its neighbour, so later status changes of two stories are never on adjacent lines;
- the fragments are deleted. This README stays.

A fragment that cannot be applied (unknown epic, column or section, a story that already has its row, or a bullet in the same section) stops the release with the file name and changes nothing. `node scripts/docs/release-stories.mjs --check` lists the pending fragments; `scripts/cicd/develop2main.sh` does not promote while one is pending.
