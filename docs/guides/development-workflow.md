# Software Development Life Cycle (SDLC) & CI/CD Workflow

**Version:** 2.21
**Status:** Living Document
**Date:** Dec 10, 2026

## Changelog

| Version | Date | Description of Changes |
| ----- | ----- | ----- |
| **2.21** | Dec 10, 2026 | Chore 12.1.5 (#944): §4, no manual E2E run before `develop2main.sh` any more: the promotion PR into `main` runs the whole suite as its required `e2e` check, `develop2main.sh` merges only after `e2e` passed, and the nightly run (02:00 UTC) tests `develop` every night it changed. Review fixes: a docs-only PR gets `e2e` green without Playwright only into `develop`; a PR into `main` also requires `e2e-release`; `develop2main.sh` merges only after `e2e` and `e2e-release` passed on the pull request itself. |
| **2.20** | Dec 10, 2026 | #935: the coverage ratchet section says that the `unit` check leaves the contract tests out and that they run in the `pipeline` check. |
| **2.19** | Dec 10, 2026 | §3 (#934): a docs-only PR gets green `db`, `build` and `e2e` checks without Supabase, a build or Playwright; a draft PR reports them as `<job> (draft)` and runs them in full once marked ready for review. Review fixes: a change under `.github/` or `scripts/cicd/` is never docs-only, and a docs-only merge into `develop` builds no short-SHA image (§1 table, §3 step 4). |
| **2.18** | Dec 9, 2026 | Chore 12.1.2 (#933): §4, before `develop2main.sh` run the full E2E suite on `develop` by hand (`gh workflow run e2e.yml --ref develop`), since a push to `develop` no longer starts it. |
| **2.17** | Dec 8, 2026 | The list of required checks names `db`. |
| **2.16** | Dec 7, 2026 | §7: `npm run docs:release -- --dry-run` previews every step and writes nothing; before, only the last step saw the option and the others really released. Any other option after the `--` is refused. A real release first checks every step, so an invalid session file also stops it before anything is written. |
| **2.15** | Dec 7, 2026 | §3 (#694): a raised mutation break value stays about one point under the measured score, as room for new code. |
| **2.14** | Dec 7, 2026 | §3 (#694): mutation check on the changed lines of a pull request: where the warnings are, how to run it locally, measured times and limits. |
| **2.13** | Dec 6, 2026 | §1 step 3 (#822): the self-host stack needs its own `JWT_SECRET` in `.env` and stops with a message without it. |
| **2.12** | Dec 6, 2026 | Chore 9.1 (#821): `docs/design/db-schema.sql` is generated (`npm run db:schema`), carries no version, date or changelog, and a pending fragment that targets it is skipped by `npm run docs:release`. |
| **2.11** | Dec 6, 2026 | #791: `npm run docs:release` checks every changelog fragment before any step writes, and a contract test rejects a malformed fragment on the PR that adds it. |
| **2.10** | Dec 6, 2026 | §4 and §7 (#784): story fragments (`docs/logbook/stories.d/`) for new story table rows and progress bullets; the release step, the promotion check and the guard cover them. |
| **2.9** | Dec 6, 2026 | §3 (#696): the unit-test coverage ratchet, how to run it and how to raise a threshold. |
| **2.8** | Dec 6, 2026 | §3 (#694): nightly mutation testing (Stryker), where to read the report and how to raise the break value. |
| **2.7** | Dec 5, 2026 | Issue #670: §3 step 1 and §4: a work branch writes a logbook session file and changelog fragments, never the generated `master-*.md` files or a version bump; the docs fragments are released into `develop` (`npm run docs:release`) before `develop2main.sh` promotes it. New §7 *Docs fragments*: what a branch writes, what is generated at release, the release step, the guard, the one-line-per-story status convention. |
| **2.6** | Dec 5, 2026 | §3 step 3: `pr-policy` also runs a warning-only TDD trail check (annotation + step summary, never fails): PRs touching `app/`, `lib/`, `components/` or `supabase/` should show a `test(…): red – …` commit before the first `green – …` commit, or carry a `TDD: exempt – <reason>` line in the description. |
| **2.5** | Dec 5, 2026 | §1 step 4: red → green TDD commits, one behaviour at a time (rules in `AGENTS.md`). |
| **2.4** | Dec 5, 2026 | §1 step 3: the local auth e-mails use the UX v3 templates in `docs/design/emails/` (wired in `supabase/config.toml`); restart the CLI stack after changing one; regenerate with `npm run emails:build`; self-hosters: `docs/design/emails/README.md` (#632). |
| **2.3** | Nov 24, 2026 | §1 step 3: the self-host `docker-compose.yml` publishes 55321 (API), 55322 (Postgres) and 55323 (Studio), overridable with `SFS_API_PORT` / `SFS_DB_PORT` / `SFS_STUDIO_PORT`, so it no longer clashes with the CLI dev stack (54321–54325) (#654). |
| **2.2** | Nov 24, 2026 | §1 step 3: `supabase/config.toml` follows the Supabase CLI 3.x schema (`[local_smtp]` replaces `[inbucket]`); the local mail catcher stays on `http://127.0.0.1:54324` (#651). |
| **2.1** | Nov 15, 2026 | §5: a push to `main` runs the copy of `back-merge.yml` on `main`; manual start and conflict procedure in `git-workflow.md` (#608). |
| **2.0** | Nov 5, 2026 | Rewritten for the lightweight Gitflow (Epic 5.1, Story 5.1.13): work branches → `develop` → `main`, `hotfix/*`, automatic back-merge PR, environments table, CI vs CD boundary (this repo builds, tests and publishes images; deploying them is up to each self-hoster). Removed the outdated `:latest` claim. |
| **1.1** | Oct 31, 2026 | Added version header and changelog. Preview script path is now `scripts/cicd/dev2preview.sh` (#274, see `scripts/README.md`). |
| **1.0** | Sep 27, 2026 | Initial version (GitHub Flow, preview and production releases). |

---

This document describes the life cycle of a change in Sacred Fire Songs, from a local branch to a released, versioned container image. The Git details (branch naming, commits, PR rules) are in [git-workflow.md](./git-workflow.md).

**CI vs CD boundary.** This public repository contains **CI** (lint, typecheck, unit, BDD, build, E2E) and **image delivery** (Docker images on GHCR). It contains **no deployment (CD)**: no deploy workflows, SSH keys, GitHub Environments or server details. How and where images are deployed is up to each self-hoster.

## 0. Branches and Environments

| Branch | Purpose | Images published by `docker.yml` | Typical environment (self-hosted) |
| --- | --- | --- | --- |
| `feat/…`, `fix/…`, `chore/…`, `docs/…` | One issue = one short-lived work branch from `origin/develop`, squash-merged into `develop` | on demand via `dev2preview.sh`: `:<branch-slug>` + rolling `:preview` | Local dev, optional preview |
| `develop` | Integration branch (GitHub default branch) | `:develop` + short SHA (none for a docs-only merge, #934) | Staging |
| `main` | Production line; only promotion PRs, `hotfix/*` and the Release Please PR land here | short SHA; a published release adds `vX.Y.Z` + `X.Y.Z` | Production (explicit `vX.Y.Z`, never `:latest`) |
| `hotfix/<issue>-<desc>` | Urgent production fix from `origin/main`, squash-merged into `main` | — | — |

No image is ever tagged `:latest`.

## 1. Local Development (Work Branches)

**Goal**: Develop in an isolated, safe environment without affecting shared data.

1. **Create an Issue**: Never write code without an issue to track it.
2. **Branch out** with a worktree from `origin/develop`:
   ```bash
   scripts/cicd/start-issue.sh <issue> <feat|fix|chore|docs> <description>
   ```
   (`hotfix` branches from `origin/main` instead, see §6.)
3. **Database Setup**:
   * **Local Supabase**: Run `npx supabase start` to spin up the local database and auth services. Your `.env.local` should point to `http://127.0.0.1:54321`. Auth e-mails (magic link, sign-up confirmation) land in the local mail catcher at `http://127.0.0.1:54324` (SMTP `54325`, section `[local_smtp]` in `supabase/config.toml`). `npx supabase migration up` applies new migrations to the running stack. The auth e-mails use the UX v3 templates in `docs/design/emails/` (wired in `supabase/config.toml`, regenerated with `npm run emails:build`; restart the stack after changing one; self-hosters: `docs/design/emails/README.md`).
   * **Self-host stack**: `docker compose up -d` (`docker-compose.yml`) uses its own host ports (API `55321`, Postgres `55322`, Studio `55323`; override with `SFS_API_PORT`, `SFS_DB_PORT`, `SFS_STUDIO_PORT`), so it can run next to the CLI stack. Port table in the README. It needs your own `JWT_SECRET` in `.env` and stops with a message without it (README, *Self-host stack: JWT secret and API keys*).
   * **Ports**: dev server on `3<issue#>`, production build / Playwright build server on `4<issue#>` (e.g. issue #237 → `3237` / `4237`).
4. **Develop & Commit**: test-first (TDD/BDD), in **Red → green commits** (full rules in `AGENTS.md`), one behaviour at a time:
   * `test(scope): red – <behaviour>`: one failing test, run and seen failing for the expected reason.
   * `feat|fix(scope): green – <behaviour>`: the smallest change that makes it pass, affected suites green.
   * Optional `refactor(scope): …` while green; docs/logbook/i18n in their own commits. Never squash a red commit into its green one before the PR.

## 2. Optional Preview (`dev2preview`)

**Goal**: Try a work branch on a real device before it reaches `develop`.

```bash
scripts/cicd/dev2preview.sh            # --dry-run only prints the image names
```

The script pushes the branch and triggers `docker.yml`, which publishes `sacred-fire-songs-app` / `-migrator` tagged with the branch slug and the rolling `:preview` tag. Pointing a preview environment at `:preview` is up to the self-hoster; this repository does not deploy it.

## 3. Pull Request into `develop`

**Goal**: Automated validation and review.

1. **Artifact Sync**: run `/sync-artifacts` (writes ONE new file `docs/logbook/sessions/YYYY-MM-DD-<issue>-<slug>.md`) and `/update-doc-changelog` for every versioned `docs/**` file you changed (writes a `docs/<area>/changelog.d/<issue>-<slug>.md` fragment, no version number), and commit them on the branch *before* opening the PR. Never edit the generated `master-*.md` files or a `**Version:**` header on a work branch (§7).
2. **Open a PR into `develop`** with a Conventional Commit title (it becomes the squash commit and drives Release Please).
3. **Required checks** (`ci.yml`, `pr-lint.yml`, `e2e.yml`): `lint`, `typecheck`, `unit`, `bdd`, `db`, `build`, `pipeline`, `isolation`, `pr-policy`, `e2e`; a PR into `main` also `e2e-release` (#944). `pr-policy` also prints a **non-blocking warning** when a code PR lacks the red → green trail; add `TDD: exempt – <reason>` to the PR description for pure docs/config/CI/dependency changes or refactors fully covered by existing tests.
   - **Docs-only PR** (only `docs/**` or Markdown outside the app, database and pipeline folders; not `docs/design/db-schema.sql`, `docs/design/emails/`, `.github/` or `scripts/cicd/`): `db` and `build` report green without starting Supabase or building, and on a PR into `develop` `e2e` reports green without running Playwright; the other checks run in full (#934). A docs-only PR into `main` still runs the whole E2E suite for `e2e` and `e2e-release` (#944).
   - **Draft PR**: fast feedback only. `db`, `build` and `e2e` skip their heavy steps and report as `db (draft)`, `build (draft)` and `e2e (draft)`, so the required checks stay *Expected*. Mark the PR **ready for review** to run them; GitHub never merges a draft.
4. **Merge**: squash-merge into `develop` after review and owner approval. `docker.yml` then publishes `:develop` + short SHA images for staging; a docs-only merge builds no image, so `:develop` stays on the previous commit, which has the same app (#934).

### Unit-test coverage ratchet (#696)

The `unit` check runs `npm run test:coverage` and fails when coverage of `lib/**` and `app/actions/**` drops below the thresholds in `vitest.config.ts`. In CI that job leaves out the contract tests, which add no coverage and run in the `pipeline` check (`VITEST_SKIP_CONTRACTS=1` on the coverage run, #935). Run the same command locally; open `reports/coverage/index.html` to find the uncovered lines (in CI: the `coverage-report` artifact, and the table in the job summary). A subset run (`npm run test:coverage -- <file>`) always fails the thresholds: only the full run counts.

**Raise a threshold** when your tests lift coverage by a whole point or more:

1. Run `npm run test:coverage` on an up-to-date branch and read the summary (the `lib/**` lines figure is in `reports/coverage/index.html`).
2. Round each percentage **down** and put the new numbers in `coverage.thresholds` in `vitest.config.ts`.
3. Put the same numbers in `FLOORS` / `LIB_LINES_FLOOR` in `testing/contracts/vitest/ci/coverage.test.ts`.

Thresholds only go up. If the check fails, add tests; do not lower a threshold or a floor.

### Nightly mutation testing (#694)

Mutation testing (Stryker) tells whether the unit tests of the pure logic in `lib/` could have failed: it mutates the code and expects a test to catch each change. It is slow (95 minutes with three workers, 49 with six on another machine), so the **full** run is not a PR check: `.github/workflows/mutation.yml` runs it every night on `develop` and on `workflow_dispatch`, and uploads the `mutation-report` artifact (open `mutation.html`). The run fails when the score drops below `thresholds.break` in `stryker.config.json`. To check a change locally, run one file: `npm run test:mutation -- --mutate lib/songs/stanzas.ts --concurrency 2` (seconds to a few minutes; the HTML report is `reports/mutation/mutation.html`). A one-file run also exits with code 1 when that file scores below the break value, as some files do today; compare the file's score before and after your change.

**Raise the break value** after a full run (`npm run test:mutation`, nightly artifact or local) that measured at least two points above it: take one point off the new total score as room for new code, round down (86.40% gives 85) and put that into `thresholds.break` in `stryker.config.json` (raise `thresholds.low` too, it may not be under `break`), and in `testing/contracts/vitest/ci/mutation.test.ts` set `BREAK_FLOOR` to the same number and `BASELINE` to the measured score, all together. If the nightly run fails, add or sharpen tests for the surviving mutants of the report; do not lower the value.

### Mutation check on pull requests (#694)

Every PR into `develop` also gets a small, **warning-only** run (`.github/workflows/mutation-pr.yml`): Stryker mutates only the lines the PR adds or changes, in the files of `mutate` in `stryker.config.json`, and lists the mutants no test caught while the code is still fresh. The list is in the job's step summary (file and line, original → mutated code, survived or no coverage), the first ten are `::warning` annotations on the diff, and the HTML report is the `mutation-pr-report` artifact. Add or sharpen the test that would have failed; an equivalent mutant (one that cannot change any behaviour) may be ignored. Survivors never fail the job and it is not a required check. A **red** job means there is no result (Stryker crashed or a test failed in its initial run), not that mutants survived.

Run the same check before pushing: `npm run test:mutation:changed` (against `origin/develop`, so fetch first; `-- --base <ref>` for another base; other options go to `stryker run`, for example `-- --concurrency 2`). Uncommitted and new files count too. The report is `reports/mutation-pr/mutation.html`.

How long: measured on a laptop with two workers while another mutation run was busy, 6 changed lines (13 mutants) took 15 seconds and 149 changed lines (214 mutants) 2 minutes 16 seconds; code that no test imports takes about a minute. A PR without a changed line in scope ends before `npm ci`. Limits:

- Stryker makes a mutant only when the whole piece of code it replaces lies inside the changed lines. Changing one line of a condition that spans three lines does not mutate that condition as a whole, and changing a line inside a function does not empty the function. The nightly run covers those.
- At most 300 changed lines per run; the summary lists what was skipped. The job stops after 30 minutes.
- Only code lines count: a PR that changes only tests (also one that weakens them) is not checked, and neither is a deletion.

## 4. Promotion `develop` → `main` and Release

**Goal**: Cut a versioned release.

First **release the docs fragments** into `develop` (§7): on a `chore/docs-release-<date>` branch from `origin/develop` run `npm run docs:release`, commit and merge the PR into `develop`. `develop2main.sh` stops with these steps while a `changelog.d/` or `stories.d/` fragment is pending or a logbook master is out of date (`--skip-docs-check` bypasses it).

No manual E2E run is needed (#944): the promotion PR into `main` runs the whole Playwright suite in four shards as its required `e2e` and `e2e-release` checks, and `develop2main.sh` merges only after both passed on the pull request itself (a nightly or manual run on the same commit does not count for that; a failed one still halts the promotion when the script watches the remaining checks). The nightly run (02:00 UTC) also tests `develop` every night it changed.

```bash
scripts/cicd/develop2main.sh --dry-run
scripts/cicd/develop2main.sh --notes-file .brain/release-summary.md
```

1. The promotion PR `develop` → `main` is merged with a **merge commit** (never squash, never `--admin`).
2. Release Please opens its release PR on `main`; merging it creates the `vX.Y.Z` tag and GitHub Release.
3. The published release makes `docker.yml` publish `vX.Y.Z` / `X.Y.Z` images.
4. **Deploy** (outside this repo): pin the explicit `vX.Y.Z` tag in your own environment and restart.

## 5. Back-merge `main` → `develop`

After every push to `main` (promotion, release commit, hotfix), `.github/workflows/back-merge.yml` opens or updates the back-merge PR `main` → `develop`. Merge it with a **merge commit** once its checks pass. A PR that does not merge cleanly gets the `back-merge-conflict` label; resolve it on a `chore/…` branch from `develop` that merges `origin/main`. The conflict comment lists the conflicting files. A push to `main` runs the copy of the workflow on `main`. If the workflow is on `main` and no back-merge PR appears, run `gh workflow run back-merge.yml --ref main` (see `git-workflow.md`, #608).

## 6. Hotfix

```bash
scripts/cicd/start-issue.sh <issue> hotfix <description>   # branch hotfix/<issue>-<desc> from origin/main
```

Open the PR with `--base main` and a `fix:` title, squash-merge it after the checks and owner approval. Release Please then proposes a patch release (§4, steps 2–4), and the back-merge PR (§5) brings the fix into `develop`.

## 7. Docs fragments: conflict-free logbook, changelogs and stories (#670, #784)

**Goal**: parallel branches (threads, agents, worktrees) never conflict in `docs/`.

Git conflicts when two branches change the same line **or adjacent lines**. The old flow made every branch append to the same end of the three logbook masters, rewrite their running **Total**, take the next `**Version:**` number and add a row at the same spot of a changelog table. Now a work branch only **adds new files**; what has to be shared is generated once per release.

| What | A work branch writes | Generated at release |
| :--- | :--- | :--- |
| Logbook | `docs/logbook/sessions/YYYY-MM-DD-<issue>-<slug>.md` with `## Tasks`, `## Walkthrough`, `## Time` (`/sync-artifacts`; format in `docs/logbook/sessions/README.md`) | `master-tasks.md`, `master-walkthrough.md`, `master-timetracking.md` (frozen history above a marker line + the fragments in date order + the computed total), by `npm run docs:logbook` |
| Version, date and changelog of a docs file | `docs/<area>/changelog.d/<issue>-<slug>.md` with `file:`, `date:` and a description, **no version number** (`/update-doc-changelog`) | the next version per fragment, the changelog row and the header version and date, by `npm run docs:release-changelogs` (fragments are deleted afterwards) |
| New story | `docs/logbook/stories.d/<issue>-<slug>.md` with the story id, issue, epic, status, table cells and the progress bullet (format: `docs/logbook/stories.d/README.md`); no edit of a story table or progress list | the row in the story table of the epic and the progress bullet in the design document, in story-id order (fragments are deleted afterwards) |
| Status of an existing story (stays in place) | one line of its own per story: the bracket in the story header (`**Story 3.6.3: [Implemented]**`) and one bullet per story in the design document progress list, a blank line between them | nothing; a summary sentence, if wanted, is generated, never written by hand |

**Release step** (`npm run docs:release`, `scripts/docs/release.mjs` = a dry run of every step, then `release-stories.mjs` + `docs:release-changelogs` + `docs:logbook`; an invalid fragment or session file stops it before anything is written, and the `committedFragments` contract test already fails the PR that adds one): run it on a `chore/docs-release-<date>` branch from `origin/develop`, commit `docs/`, open the PR into `develop` and merge it (squash) *before* promoting. To look first, `npm run docs:release -- --dry-run` shows what every step would do and writes nothing; any other option after the `--` is refused. It is deterministic (running it twice changes nothing) and covers every versioned file: markdown and HTML files with the `**Version:**` header and a `| Version | Date | … |` table in any order. `docs/design/db-schema.sql` is **not** versioned: it is generated from the migrations (`npm run db:schema`), carries no version, date or changelog, and a pending fragment that still targets it is skipped by the release (prints "generated, not versioned") and warned about by the guard. `scripts/cicd/develop2main.sh` refuses to promote while a changelog or story fragment is pending or a master is out of date; this repository never commits to `develop` on its own, so the step stays a reviewed PR.

**Guard**: the `pr-policy` job also runs `scripts/docs/check-docs-guard.mjs`. It warns (annotation + step summary, never fails; `DOCS_GUARD_STRICT=1` makes it fail) when a work branch edits a generated master or a version header, adds a fragment with a `version:` line, adds a story table row or progress bullet by hand, or changes a versioned docs file without a fragment that targets it. The `chore/docs-release-*` branch and the promotion are exempt. Tests: `testing/contracts/vitest/docs/` (including a real-git proof that two parallel branches merge without a conflict, whichever merges first).

**New docs files** start at `**Version:** 1.0` with a first changelog row and need no fragment.
