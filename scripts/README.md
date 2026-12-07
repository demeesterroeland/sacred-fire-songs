# Scripts

Helper scripts for **Sacred Fire Songs**, grouped by purpose. Run them from the **repository root**.

```
scripts/
├── cicd/     # Issue worktrees, preview/production promotion, benchmarks, GitHub roadmap & story sync
├── db/       # Migrations, test-database setup, random seeding, staging clone, Supabase settings
├── dev/      # Local development helpers (icons, ChordPro debugging, sample audio, isolation and ops guards, UX screenshot capture)
├── docs/     # Docs fragments: logbook session files → generated masters, changelog fragments → versions, guard
└── README.md
```

Every script lives in exactly one category folder (`cicd`, `db`, `dev`, `docs`); only this README sits directly in `scripts/`. `testing/scripts/scripts-layout.bats` (`npm run test:scripts`) enforces this and checks that every script is listed below. When you add a script, put it in a category and add a row here. The ChordPro song collection and the songbook/PDF scripts live in the sibling repository `sacred-fire-songs-collection`.

## `scripts/cicd/`: workflow, delivery and GitHub sync

| Script | Purpose | Usage |
| --- | --- | --- |
| `cicd/start-issue.sh` | Creates worktree `.worktrees/issue-<n>` and branch `<type>/<n>-<desc>` from `origin/develop` (`hotfix` from `origin/main`), symlinks `.env.local`, adds an empty commit holding the Conventional Commit PR title. Rejects unknown types (allowed: `feat`, `fix`, `chore`, `docs`, `hotfix`) and non-numeric issue numbers (exit 2). | `scripts/cicd/start-issue.sh <issue> <type> <description...>` |
| `cicd/restart.sh` | Builds the worktree of an issue and starts the production server on port `4<issue>`. | `scripts/cicd/restart.sh <issue>` |
| `cicd/dev2preview.sh` | Pushes the current work branch, triggers the Docker build (branch tag + rolling `:preview`) and prints the `sacred-fire-songs-app` / `-migrator` image names. Refuses `main`/`develop`. `--dry-run` only prints the names. | `scripts/cicd/dev2preview.sh [--force] [--dry-run]` |
| `cicd/develop2main.sh` | Gitflow promotion: first checks that origin/develop has no pending docs fragments (`docs/**/changelog.d/`, `docs/logbook/stories.d/`) and up-to-date logbook masters (stops with the `npm run docs:release` steps otherwise), then opens/reuses the PR `develop` → `main`, waits for checks, asks for confirmation and merges with a **merge commit** (never `--squash`/`--admin`), then merges the Release Please PR and prints the explicit `vX.Y.Z` images. Deploying is outside this repo. `--dry-run` calls no `gh` command. | `scripts/cicd/develop2main.sh [--yes] [--skip-release] [--skip-docs-check] [--notes-file <f>] [--dry-run]` |
| `cicd/run-performance-benchmark.sh` | Runs the performance benchmark against a URL, lists saved runs or builds a comparison report. | `npm run test:perf` or `scripts/cicd/run-performance-benchmark.sh [url] [--sample N] [--reuse <runId>]` |
| `cicd/setup_github_roadmap.py` | Idempotently creates the Epic 5.1 GitHub issue tree from `testing/bdd/features/gitflow-cicd.feature`. | `python3 scripts/cicd/setup_github_roadmap.py [--dry-run]` |
| `cicd/sync-stories-to-gh.mjs` | Pushes the user stories in `docs/logbook/epic&user stories.md` to GitHub Issues (Claude Code `PostToolUse` hook in `.claude/settings.json`, or manually). | `node scripts/cicd/sync-stories-to-gh.mjs "<path to epic&user stories.md>"` |
| `cicd/sync-stories-from-gh.mjs` | Marks stories whose GitHub issue is closed as `[Implemented]` in the epic document. | `node scripts/cicd/sync-stories-from-gh.mjs` (or `/sync-stories`) |
| `cicd/lib/parseStories.mjs` | Shared parser used by the story-sync scripts (tested by `testing/unit/tests/parseStories.test.mjs`). | Imported, not run directly |
| `cicd/lib/syncStoriesFromGh.mjs` | Pure status-update logic for `sync-stories-from-gh.mjs`: only issues closed as completed promote an open story; recorded statuses are never overridden (tested by `testing/unit/tests/scripts/syncStoriesFromGh.test.ts`). | Imported, not run directly |
| `cicd/lib/prPolicy.mjs` | Gitflow PR policy: Conventional Commit title + allowed head → base branches. Run by `.github/workflows/pr-lint.yml`; tested by `testing/unit/tests/ci/prPolicy.test.ts`. | `PR_TITLE=… PR_HEAD=… PR_BASE=… node scripts/cicd/lib/prPolicy.mjs` |
| `cicd/lib/tddTrail.mjs` | Warning-only TDD trail check: a PR touching `app/`, `lib/`, `components/` or `supabase/` should have a `test(…): red – …` commit before its first `green – …` commit (or a `TDD: exempt – <reason>` line). Never fails; run by `.github/workflows/pr-lint.yml`; tested by `testing/unit/tests/ci/tddTrail.test.ts`. | `PR_HEAD=… PR_BODY=… PR_NUMBER=… GITHUB_REPOSITORY=… GH_TOKEN=… node scripts/cicd/lib/tddTrail.mjs` |
| `cicd/lib/bddPendingRatchet.mjs` | Shrink-only ratchet for pending BDD scenarios (#799): fails when the profile's Cucumber JSON report has a pending/undefined scenario that is not in `testing/bdd/pending-baseline.json`, or a baseline scenario is no longer pending. Run by the `bdd` (`unit`) and `db` (`seed`) jobs of `.github/workflows/ci.yml`; tested by `testing/contracts/vitest/scripts/bddPendingRatchet.test.ts`. | `node scripts/cicd/lib/bddPendingRatchet.mjs <profile> [--report <file>] [--baseline <file>]` |
| `cicd/lib/pendingBaselineWarning.mjs` | Warning-only guard for the pending BDD baseline (#799): annotation and step summary when a count in `testing/bdd/pending-baseline.json` is higher than on the base branch; never fails. Run by the `pr-policy` job of `.github/workflows/pr-lint.yml`; tested by `testing/contracts/vitest/scripts/pendingBaselineWarning.test.ts`. | `node scripts/cicd/lib/pendingBaselineWarning.mjs <base-baseline> [<head-baseline>]` |

## `scripts/docs/`: logbook, changelog and story fragments (#670, #784)

Work branches write **fragments** (one new file each) and never edit the generated masters or a version header, so parallel branches merge without a docs conflict. The versions and masters are produced once per release. See `docs/guides/development-workflow.md` §7 and `docs/logbook/sessions/README.md`.

| Script | Purpose | Usage |
| --- | --- | --- |
| `docs/build-logbook.mjs` | Rebuilds `master-tasks.md`, `master-walkthrough.md` and `master-timetracking.md` (everything below the marker line) from `docs/logbook/sessions/YYYY-MM-DD-<issue>-<slug>.md` in date order, with the computed time total. Deterministic; the history above the marker is frozen. `--check` writes nothing and exits 1 when a master is out of date. | `npm run docs:logbook` (`-- --check`) |
| `docs/release-stories.mjs` | Folds every `docs/logbook/stories.d/<issue>-<slug>.md` fragment into the story table of its epic and the progress list of the design document, in story-id order, and deletes the fragments. A bad fragment changes nothing. `--check` lists pending fragments (exit 1). | `npm run docs:release` (`node scripts/docs/release-stories.mjs --check`) |
| `docs/release-changelogs.mjs` | Gives every `docs/**/changelog.d/*.md` fragment the next version of its target file, writes the changelog rows (or the SQL header entries) and the `**Version:**` / `**Date:**` header once, and deletes the fragments. `--check` lists pending fragments (exit 1), `--dry-run` prints the versions. | `npm run docs:release-changelogs` (`-- --check`, `-- --dry-run`) |
| `docs/check-docs-guard.mjs` | Warning-only guard for pull requests (run by `.github/workflows/pr-lint.yml`): a generated master or a version header edited on a work branch, a fragment with a version, a versioned docs file without a changelog fragment. `DOCS_GUARD_STRICT=1` makes it fail. | `PR_HEAD=… PR_NUMBER=… GITHUB_REPOSITORY=… GH_TOKEN=… node scripts/docs/check-docs-guard.mjs` |
| `docs/lib/logbook.mjs` | Fragment parser and master builder used by `build-logbook.mjs` (tested by `testing/unit/tests/docs/logbook*.test.ts`). | Imported, not run directly |
| `docs/lib/changelog.mjs` | Changelog fragment parser and version/row writer for markdown, HTML and SQL headers (tested by `testing/unit/tests/docs/changelog*.test.ts`, including every versioned file of `docs/`). | Imported, not run directly |
| `docs/lib/stories.mjs` | Story fragment parser and the row and bullet writers (tested by `testing/contracts/vitest/docs/releaseStoriesCli.test.ts`). | Imported, not run directly |
| `docs/lib/docsGuard.mjs` | The guard rules as a pure function (tested by `testing/unit/tests/docs/docsGuard.test.ts`). | Imported, not run directly |

The release step is `npm run docs:release` (= `release-stories.mjs` + `docs:release-changelogs` + `docs:logbook`), run on a `chore/docs-release-<date>` branch and merged into `develop` before `scripts/cicd/develop2main.sh` promotes it.

## `scripts/db/`: database and seed data

| Script | Purpose | Usage |
| --- | --- | --- |
| `db/run-migrations.sh` | Supabase-compatible migration runner (`psql`, advisory lock, `supabase_migrations` tracking); entrypoint of the migrator image. Stops before applying anything when two files share a version, or an applied version is recorded under another name (tested by `testing/contracts/scripts/run-migrations.bats`). | Copied by `Dockerfile.migrator`; `POSTGRES_HOST=… POSTGRES_PASSWORD=… scripts/db/run-migrations.sh` |
| `db/generate-schema.mjs` | Generates `docs/design/db-schema.sql` (the readable reference of the final schema, each object once, grouped per table) from `supabase/migrations/`: builds a throwaway local Supabase stack (own project id, random free ports, removed afterwards also after a failure or an interrupt, which ends with a non-zero exit code; never your own local database), dumps it with the stack's `pg_dump` and formats the dump (`db/lib/schemaDump.mjs`). `--check` writes nothing and exits 1 with the diff when the committed file differs (what the CI `db` job runs). Needs Docker, takes about a minute. | `npm run db:schema` (`-- --check`, `-- --out <file>`) |
| `db/lib/generateSchema.mjs` | Builds the throwaway Supabase stack from `supabase/migrations/`, clears the platform default privileges, dumps the schema and returns the formatted text; also used by the `@seed` scenarios of `schema-reference.feature`. Honours `SUPABASE_BIN`. | Imported by `db/generate-schema.mjs` |
| `db/lib/schemaCoverage.mjs` | Compares the throwaway stack before and after the migrations and names what a migration changes that `docs/design/db-schema.sql` cannot show (a schema, publication or role of its own, a change to a platform table); also finds the extensions and storage buckets the migrations create, which the file lists. | Imported by `db/lib/generateSchema.mjs` |
| `db/lib/throwawayStack.mjs` | Stack config rewrite (own project id, free ports, no seed), free port picker and the comparison of the committed and the generated file with the failure message naming `npm run db:schema`. | Imported by `db/generate-schema.mjs` |
| `db/setup-test-db.mjs` | Wipes the test database and seeds the fixed accounts plus random songs, playlists and recordings (`E2E_RANDOM_SONGS_COUNT`, default 80). | Run by the Playwright `globalSetup` (`e2e/global-setup.ts`); `node scripts/db/setup-test-db.mjs` |
| `db/random-seeder.mjs` | Database-side (PL/pgSQL) random seeder with deterministic anchor songs covering every song shape in `testing/bdd/features/song.feature`. | Imported by `setup-test-db.mjs` and `export-random-seed.mjs` |
| `db/export-random-seed.mjs` | Writes `supabase/seeds/03_songs_random_generated.sql` from the random seeder (needs a local database). | `npm run seed:generate` or `node scripts/db/export-random-seed.mjs [count]` |
| `db/upload-sample-recordings.mjs` | Uploads the sample MP3s from `supabase/seeds/audio/` to the `rehearsals` bucket for every `user_recordings` row whose file is missing, round-robin, and stores each file's real duration (`ffprobe`, 30 s fallback). Takes that already have a file keep it; `--force` replaces all. Local stack only; refuses non-localhost URLs. Run after `npx supabase db reset`, or whenever takes have no audio. | `npm run seed:audio` (`-- --force`) |
| `db/rename-seed-accounts.mjs` | Gives the four seeded accounts (fixed seed ids) their placeholder addresses (`<role>@sfs.example`) in `auth.users`, `auth.identities` and `profiles`, so an existing local stack matches the seed files without a reset. Idempotent. Local stack only; refuses non-localhost database hosts. | `npm run seed:rename-accounts` |
| `db/clone-prod-to-staging.sh` | Copies production data to the staging database in one transaction (asks for confirmation). | `scripts/db/clone-prod-to-staging.sh [--yes] [--delete-backup]` |
| `db/supabase_rate_limits.sh` | Reads and updates the Supabase Auth rate limits through the Management API (`SUPABASE_ACCESS_TOKEN`, `SUPABASE_PROJECT_ID` from `.env.local`). | `scripts/db/supabase_rate_limits.sh` |
| `db/generate-translation-language-names.ts` | Prints the generated language-name list of migration `20261112140000_translation_versions_to_translations.sql` (names folded like the SQL, each with the tag the app's `translationLanguageTag` gives it). Run it once before the migration is released, paste the block into the migration and write it to the snapshot `testing/unit/tests/songs/fixtures/translation-language-names.sql`; `testing/unit/tests/songs/translationLanguageSql.test.ts` compares the two (independent of the Node's ICU data). The migration is frozen once released. | `npx tsx scripts/db/generate-translation-language-names.ts` |

## `scripts/dev/`: local development helpers

| Script | Purpose | Usage |
| --- | --- | --- |
| `dev/generate-icons.mjs` | Generates the PWA icon sizes from `public/icons/icon.svg` with `sharp`. | `node scripts/dev/generate-icons.mjs` |
| `dev/debug_chordpro.js` | Prints the ChordSheetJS parse tree of a small ChordPro sample. | `node scripts/dev/debug_chordpro.js` |
| `dev/test_chord_parsing.ts` | Prints the parse result of a ChordPro sample in TypeScript (manual check, not a Vitest test). | `npx tsx scripts/dev/test_chord_parsing.ts` |
| `dev/generate-sample-recordings.py` | Synthesizes the deterministic 30 s, 140 BPM sample recordings (frame drum, rattle, hummed melody with group answer, fire crackle) in `supabase/seeds/audio/`. Needs `numpy` and `ffmpeg`. | `python3 scripts/dev/generate-sample-recordings.py` |
| `dev/isolation-guard.sh` | Blocks private deployment details from this public repo, using a denylist kept outside the repo (`~/.config/sfs/denylist`, CI: `ISOLATION_DENYLIST`). Runs as git hooks, Claude Code hook and the `isolation` CI job. | `scripts/dev/isolation-guard.sh --tree` (or `--staged`, `--claude-hook`, `FILE…`) |
| `dev/ops-guard.sh` | Asks for confirmation before server operations from this public repo (`ssh`, `scp`, `sftp`, `rsync` to `host:`, remote `docker`); server work belongs in the maintainer's private infra repo. Matches commands, not names (#630). | Claude Code `PreToolUse` hook: `scripts/dev/ops-guard.sh --claude-hook` |
| `dev/build-email-templates.ts` | Regenerates the e-mail templates in `docs/design/emails/` from `lib/notifications/emailTemplates.ts` (UX v3 layout, Story 6.2.27). | `npm run emails:build` |
| `dev/ux/capture-routes.mjs` | Captures every route per role (guest, member, admin) and viewport as PNG into `docs/ux-research/screenshots/` (Playwright; needs the app on `http://localhost:3000` against the seeded local Supabase). | `node scripts/dev/ux/capture-routes.mjs [mobile\|desktop]` |
| `dev/ux/capture-flows.mjs` | Captures interactive states (menus, drawer, recorder with fake microphone, share / publish / attribution modals) for the UX research. | `node scripts/dev/ux/capture-flows.mjs [mobile\|desktop]` |
| `dev/ux/capture-story.sh` | UX v2 per-story before/after set: runs `capture-routes.mjs` at 390 px in light and dark for selected routes/roles and re-encodes as 390 px WebP into `docs/ux-research/screenshots/ux-v2/<issue>/`. | `scripts/dev/ux/capture-story.sh <issue> <before\|after> <base-url> [routes] [roles]` |
| `dev/ux/capture-validation-1.sh` | UX v2 validation round 1 before/after set: runs `capture-validation-1.mjs` at 390 px in light and dark (the review-round shots 07 to 09, with ▶ on a short phone window, the member Search options and a scrolled desktop list, only for `after`) and re-encodes as WebP into `docs/ux-research/screenshots/ux-v2/validation-1/`. | `scripts/dev/ux/capture-validation-1.sh <before\|after> <base-url>` |
| `dev/ux/capture-validation-1.mjs` | Captures the screens and states changed in validation round 1; run through `capture-validation-1.sh`, which sets `UX_PHASE`, `UX_BASE_URL`, `UX_OUT` and `UX_SCHEME`. | Run through `capture-validation-1.sh` |
| `dev/ux/capture-validation-2.sh` | UX v2 validation round 2 (batch 2) before/after set: runs `capture-validation-2.mjs` at 390 px in light and dark (plus a 1440 px desktop admin shot) and re-encodes as WebP into `docs/ux-research/screenshots/ux-v2/validation-2/`. | `scripts/dev/ux/capture-validation-2.sh <before\|after> <base-url>` |
| `dev/ux/capture-validation-2.mjs` | Captures the screens and states changed in validation round 2 (Sign In, floating +, headings, category counts, full title, reading tools, one menu, naming, section labels); run through `capture-validation-2.sh`. It creates and removes one fixture song. | Run through `capture-validation-2.sh` |
| `dev/ux/lib.mjs` | Shared helpers for the UX capture scripts (viewports, test accounts, seeded song IDs, `shot()`). See `docs/ux-research/README.md`. | Imported, not run directly |
