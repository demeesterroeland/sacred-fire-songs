# Chore, #670: conflict-free logbook and changelogs via fragment files

## Tasks

- [x] Read the issue (incl. the Dec 5 scope extension), `AGENTS.md`, the two commands, the masters and `develop2main.sh`
- [x] Logbook: `parseSessionFragment`, `buildMasters` (frozen history + marker + generated block, computed total), `docs:logbook` CLI with `--check`; masters migrated, history hash-checked
- [x] Changelogs: fragment parser, `applyFragments` for markdown, HTML and SQL headers (tested on every versioned file of `docs/`), `docs:release-changelogs` / `docs:release` CLI
- [x] Guard: pure `checkDocsGuard`, CLI in `pr-policy` (warning-only, `DOCS_GUARD_STRICT=1` fails)
- [x] `develop2main.sh` stops while fragments are pending or masters lag (`--skip-docs-check`); bats tests
- [x] Story status: one line per story in Epic 3.6 and the design doc progress list
- [x] Proof test with real git: two branches, same base, no conflict, same result whichever merges first
- [x] Rules: `AGENTS.md`, `/sync-artifacts`, `/update-doc-changelog`, `/start-story`, PR template, workflow guides, `scripts/README.md`, `docs/testing/docs-fragments.feature`
- [ ] CI green, owner review and merge; owner to confirm the assumed decisions (release step as a reviewed PR, guard warning-only)

## Walkthrough

- **Why:** five parallel PRs (#676 to #680) each conflicted on merge in the three logbook masters (append at the end, rewritten **Total**), the version header and changelog table of the design doc, the epic document, `db-schema.sql` and the workflow guides, plus shared status sentences. A work branch now only **adds files**: a session file and changelog fragments. What has to be shared (masters, version numbers, rows, header dates) is produced once per release.
- **Logbook:** `docs/logbook/sessions/YYYY-MM-DD-<issue>-<slug>.md` with `## Tasks`, `## Walkthrough`, `## Time`. `scripts/docs/build-logbook.mjs` (`npm run docs:logbook`) writes everything below the marker line of the three masters; the history above it is frozen byte for byte (hash test). The old final **Total** row left the history because it is derived data (the 148 rows sum to exactly 310.8 h); the generated table ends with the computed total.
- **Changelogs:** `docs/<area>/changelog.d/<issue>-<slug>.md` (`file:`, `date:`, description, no version). `npm run docs:release-changelogs` gives each fragment the next version of its target (minor + 1, per fragment, oldest first), writes the row in the style and order of the existing table (newest-first or oldest-first), sets the header version and date (date of the newest fragment, so the result does not depend on the clock) and deletes the fragments. SQL: the `(vX.Y: …)` entry above the newest one, plus the header date and the "migrations up to" sentence. A test applies two probe fragments to every versioned file of `docs/` so a new file layout cannot slip in unnoticed.
- **Story status:** git conflicts on adjacent lines too (shown by a control in the proof test), so the status of a story is its own header line and the design doc progress list has one bullet per story with a blank line between.
- **Promotion:** this repository never commits to `develop` by script, so the release step is a reviewed PR (`chore/docs-release-<date>`, `npm run docs:release`). `develop2main.sh` checks origin/develop (a `git archive` copy) for pending fragments or stale masters and stops with the steps; `--skip-docs-check` bypasses it; older develop commits without the scripts promote as before.
- **Guard:** warning-only in `pr-policy` (annotation and step summary, like the TDD trail), `DOCS_GUARD_STRICT=1` makes it fail. The pure function is unit-tested; flipping to blocking is one env var once in-flight branches have moved over.
- **Assumptions for the owner:** (1) the release step stays a PR rather than the script committing to `develop`; (2) the guard only warns for now; (3) the old Total row was removed from the frozen timetracking history; (4) the epic status sentence was dropped rather than generated; (5) `docs/testing/*.feature` version headers (`# Version:`) are not covered by the release step (the glob rule names md, sql, html).
- **Editing the epic file:** done with a script, not the Edit tool, so the `PostToolUse` story-sync hook did not touch GitHub issues.
- **Tests:** `testing/unit/tests/docs/` (fragment parsing, masters, both CLIs, every versioned file, guard, status lines, migration hash, real-git proof), `testing/scripts/develop2main.bats`, `scripts-layout.bats` (new `scripts/docs` category), `docs/testing/docs-fragments.feature` (`@ci-contract` scenarios in `test:bdd:ci-gate`).

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-05 | **Chore/Docs (#670)**: logbook session fragments and generated masters (parser, builder, CLI, migration with frozen-history hash). (estimate) | 2.0 |
| 2026-12-05 | **Chore/Docs (#670)**: changelog fragments for every versioned docs file (markdown, HTML, SQL), release CLI, guard and its CI wiring, `develop2main.sh` check with bats tests. (estimate) | 2.5 |
| 2026-12-05 | **Chore/Docs (#670)**: one status line per story, real-git proof test, rules in AGENTS.md and the commands, guides, feature file, PR. (estimate) | 1.5 |
