# Testing

The one guide for all tests: where a test goes, how to run it and which CI job runs it.
The rules a test must follow in detail are in [testing/test-rules.md](testing/test-rules.md).

Write the failing test first, then the code, one behaviour at a time (`red –` and `green –` commits, see
[AGENTS.md](AGENTS.md)).

`testing/contracts/vitest/docs/testingGuide.test.ts` fails when this guide names a folder, file, npm script or CI job
that does not exist.

## Where does my test go?

| You test | Layer | Folder | File | Run |
| --- | --- | --- | --- | --- |
| Types and code style | L1 | | | `npm run typecheck`, `npm run lint` |
| Logic: `lib/`, `app/actions/`, `hooks/` | L2 | `testing/unit/tests/` | `*.test.ts` | `npm test` |
| A React component (Testing Library) | L3 | `testing/unit/tests/components/` | `*.test.tsx` | `npm test` |
| User-visible behaviour, no database | L2 | `testing/bdd/features/<domain>/` | `*.feature`, tag `@unit` | `npm run test:bdd:unit` |
| Behaviour that needs the database | L4 | `testing/bdd/features/<domain>/` | `*.feature`, tag `@seed` | `npm run test:bdd:seed` |
| Row-level security, grants, triggers, SQL functions | L4 | `supabase/tests/database/` | `*.test.sql` (pgTAP) | `npm run test:db` |
| The repo itself: workflows, docs, layout, migrations | L4 | `testing/contracts/vitest/` | `*.test.ts` | `npm test` |
| Shell scripts | L4 | `testing/contracts/scripts/` | `*.bats` | `npm run test:scripts` |
| A user journey in a real browser | L5 | `testing/e2e/tests/<domain>/` | `*.spec.ts` | `npm run test:e2e` |

Extra steps for some tests:

- **Component test:** start the file with `// @vitest-environment jsdom`.
- **Cucumber scenario:** its steps go in `testing/bdd/steps/<domain>/` as `*.steps.ts`.
- **A test or script that opens the database:** use `localClient` or `localPool`
  ([rules](testing/test-rules.md#database-connections)).
- **pgTAP suite or database contract** (`testing/contracts/vitest/db/`): add the file name to the list in
  `testing/contracts/vitest/layout/db.test.ts`.
- **Playwright spec:** give at least one test the tag `@smoke`, or list the file in `testing/e2e/nightly-only.txt`. A
  `@smoke` test that runs on desktop works [without a database](#smoke-tests-work-without-a-database).
- **`@e2e` scenario:** link it to its Playwright test ([rules](testing/test-rules.md#e2e-scenario-traceability)).

`typecheck` does not cover `testing/` (see `tsconfig.json`); `lint` does.

## Folder map

Test code lives under `testing/`, with one exception: the pgTAP suites stay in `supabase/tests/database/`. Plain
`supabase test db` looks there by default, and the suites sit next to the migrations they check.

| Folder | Holds |
| --- | --- |
| `testing/unit/tests/` | Vitest project `unit`. Mirrors the source folders (`app/`, `components/`, `hooks/`, `lib/`) |
| `testing/contracts/vitest/` | Vitest project `contracts`: checks on the repo itself |
| `testing/contracts/scripts/` | bats suites for `scripts/` |
| `testing/bdd/features/` | Gherkin, one folder per capability (`<domain>`) |
| `testing/bdd/steps/` | Cucumber step definitions, same domain folders |
| `testing/bdd/support/` | Cucumber world, database access, harnesses |
| `testing/fixtures/` | Test data: ChordPro and text samples, SQL, a fake Supabase client |
| `testing/support/` | Helpers and fakes shared by test suites |
| `testing/performance/` | Benchmark scripts |
| `supabase/tests/database/` | pgTAP suites |
| `testing/e2e/tests/` | Playwright specs, one folder per product domain |
| `testing/e2e/fixtures/` | Playwright helpers: accounts, fixed ids, page actions |

Playwright also uses `testing/e2e/auth.setup.ts`, `testing/e2e/global-setup.ts`, `testing/e2e/global-teardown.ts` and `playwright.config.ts`.
Database seeds are in `supabase/seeds/`. The other configs are `vitest.config.ts`, `cucumber.json` and
`stryker.config.json`.

## Naming and tags

- Folders follow the product domain. File names say what behaviour they test.
- No release or review-round names (`ux-v2`, `validation-1`, `round-two`, `repro`) in feature, step, browser or unit
  test files.
- A comment or current document that names a test file names one that exists:
  `testing/contracts/vitest/layout/testReferences.test.ts` fails with the file, the line and the missing path.
- No test file directly in `testing/unit/tests/` or `testing/e2e/tests/`.
- `testing/unit/tests/` holds only test files. Test data goes in `testing/fixtures/`. A unit test does not read
  `.github/`, `scripts/` or `package.json`: that is a contract test.
- Name the story or issue in a comment at the top of a test file.

| Tag | Meaning |
| --- | --- |
| `@unit` | Cucumber, in memory, no database |
| `@seed` | Cucumber against the seeded local database |
| `@e2e` | Gherkin that a Playwright test proves; no Cucumber profile selects it |
| `@ci-contract` | Pipeline behaviour. CI runs only the stories that the `ci-gate` profile in `cucumber.json` selects: add your `@story-<id>` tag there |
| `@story-<id>` | The story a scenario belongs to |
| `@scenario:<id>` | Links an `@e2e` scenario to its Playwright test |
| `@wip` with `@planned-unit` or `@planned-e2e` | Offline library scenario (#357) that waits for its story; it becomes `@unit` or `@e2e` when it is built |
| `@smoke` | Playwright test that also runs on every pull request |
| `@headed` | Playwright test that needs the headed projects (audio, media focus) |

## Run the tests

No database needed:

```bash
npm run lint
npm run typecheck
npm test                      # unit and contract tests
npm test -- chordUtils        # only files whose path matches
npm run test:coverage         # the same, with the coverage thresholds (CI leaves the contract tests out of this run)
npm run test:bdd:unit         # @unit scenarios
npm run test:bdd:i18n         # @unit scenarios tagged @i18n
npm run test:bdd:offline      # @unit scenarios tagged @offline
npm run test:bdd:offline-library  # offline library epic (#357); fails while planned scenarios are pending
npm run test:bdd:ci-gate      # pipeline scenarios of finished stories
npm run test:scripts          # bats
npm run test:mutation:changed # mutation tests on your changed lines
```

With the local Supabase stack (needs Docker):

```bash
npx supabase start
npx supabase db reset         # applies migrations and seeds; erases local data
npm run test:db               # pgTAP
npm run test:bdd:seed         # @seed scenarios
npm run test:bdd              # @unit and @seed
npm run db:schema -- --check  # docs/design/db-schema.sql matches the migrations
```

`@seed` scenarios use `DATABASE_URL`, by default the local stack, and refuse a database that is not on this machine. Some also call the Supabase API and fail without its
address and keys. Export those of the local stack first, as the `db` job in `.github/workflows/ci.yml` does:

```bash
eval "$(npx supabase status -o env | grep -E '^(API_URL|PUBLISHABLE_KEY|ANON_KEY|SECRET_KEY|JWT_SECRET)=')"
export NEXT_PUBLIC_SUPABASE_URL_DEV="$API_URL"
export NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV="$PUBLISHABLE_KEY"
export NEXT_PUBLIC_SUPABASE_ANON_KEY_DEV="$ANON_KEY"
export SUPABASE_SECRET_KEY="$SECRET_KEY"
export SUPABASE_JWT_SECRET="$JWT_SECRET"
```

`npm run test:bdd:ci` runs every `@ci-contract` scenario, including work that is not built yet. CI does not run it.

## End-to-end tests (Playwright)

First time:

```bash
npx supabase start
cp .env.test.example .env.test       # then fill in the key from: npx supabase status
npx playwright install chrome        # the projects use the Chrome channel
```

```bash
npm run test:e2e              # everything
npm run test:e2e:smoke        # @smoke only
npm run test:e2e:headless     # everything but @headed
npm run test:e2e:headed       # show the browser windows
npm run test:e2e:ui           # interactive mode
```

> **Warning:** every run first empties and reseeds the database (`scripts/db/setup-test-db.mjs`), so with the setup
> above you lose your local development data. `E2E_REUSE_DB=1` skips that step. `E2E_BASE_URL` does **not** skip it.
> The setup, the specs and every other script or test that opens a database refuse one that is not on this machine,
> before they connect. They accept every database on this machine: never let `DATABASE_URL` name a tunnel to real data or a self-hosted copy that you use.

- Playwright builds and starts a production build on `PORT` (default 3000). Locally, it uses a server that already
  answers on that port instead, so stop your dev server first. Set `E2E_BASE_URL` to test a server elsewhere.
- **Roles:** `testing/e2e/auth.setup.ts` signs in every role of `testing/e2e/fixtures/roles.ts`. A spec picks one with
  `test.use({ storageState: ROLES.member.storage })`. A guest spec sets no `storageState`. Sessions are saved in
  `testing/e2e/.auth/`.
- **Another environment:** always set `E2E_REUSE_DB=1` together with `E2E_BASE_URL`, or the run empties your local
  database, or stops when your database variables name another host. With `E2E_REUSE_DB=1` the clean-up after the run
  still deletes test rows in a local database; when `DATABASE_URL` names another host, it warns and is skipped. A remote
  spec only reads, or removes what it created itself.
- **Passwords there:** the environment needs the seeded accounts, with private passwords. `E2E_PASSWORD_ADMIN`,
  `E2E_PASSWORD_GATEKEEPER`, `E2E_PASSWORD_MUSICIAN` and `E2E_PASSWORD_MEMBER` tell the tests which password an account
  already has; they do not set it. A role without its own variable uses `NEXT_PUBLIC_DEV_TEST_PASSWORD`. Never use the
  public seed password on a reachable database.
- Specs that write rows directly use `DATABASE_URL`; with a local stack it is set for you.
- Songs are generated: the setup seeds random ones (`E2E_RANDOM_SONGS_COUNT`, default 80). `npm run seed:generate`
  rebuilds the static seed `supabase/seeds/03_songs_random_generated.sql`.
- Test the integrated journey; do not repeat what a unit test already covers.
- A failure in the full CI run: fix the test, or quarantine it with `test.fixme(true, '#<issue>: …')`. Never leave
  the job red.
- `@headed` tests: `E2E_FORCE_HEADLESS=1` runs them headless, as CI does.
- Error `Executable doesn't exist ... ffmpeg-linux`: run `npx playwright install ffmpeg`.

### Smoke tests work without a database

The `@smoke` tests also check a deployed site (`E2E_BASE_URL`), with the desktop project. The runner reaches the website
there and not the database, so a desktop `@smoke` test uses the browser only ([rules](testing/test-rules.md#smoke-tests-and-a-deployed-site)).
A check against the stored rows goes in a test without `@smoke`.

Job `e2e-smoke` checks this on every pull request into `develop`. It runs the desktop smoke tests with `DATABASE_URL` pointing at a closed
port, so a test that needs the database fails there. The mobile smoke tests run apart, with the database: the
phone-only audit (`testing/e2e/tests/a11y/audit.spec.ts`) seeds its rows and skips itself on desktop. The uploaded
report has a `desktop` and a `mobile` folder. `testing/contracts/vitest/ci/e2eSmokeWithoutDatabase.test.ts` keeps the
workflow this way.

## Performance

`npm run test:perf` benchmarks a running app (default `localhost:3000`). The k6 load test
(`npm run test:perf:load` and the performance workflow) does not work today: its scripts are not in the repo (#296).

## Reports

Everything generated goes in `reports/` (ignored by git).

| Folder | Content |
| --- | --- |
| `reports/vitest/` | JUnit results (written in CI) |
| `reports/coverage/` | Coverage |
| `reports/cucumber/` | Cucumber results, one set per profile |
| `reports/playwright/html/` | Playwright report |
| `reports/playwright/artifacts/` | Traces, screenshots, videos |
| `reports/mutation/` | Full mutation run |
| `reports/mutation-pr/` | Mutation run on changed lines |
| `reports/performance/` | Benchmark results |

## What CI runs

All workflows are in `.github/workflows/`.

| Workflow | Job | Runs | When |
| --- | --- | --- | --- |
| `ci.yml` | `lint` | `npm run lint` | PRs into `develop` and `main`, push to `develop` and `main`, by hand |
| `ci.yml` | `typecheck` | `npm run typecheck` | same |
| `ci.yml` | `unit` | `npm run test:coverage`, without the contract tests (`VITEST_SKIP_CONTRACTS=1`): unit tests and the coverage ratchet | same |
| `ci.yml` | `bdd` | `npm run test:bdd:unit` and the pending-scenario ratchet | same |
| `ci.yml` | `db` | pgTAP, `@seed` scenarios, ratchet, schema reference check | same |
| `ci.yml` | `build` | `npm run build` | same |
| `ci.yml` | `pipeline` | actionlint, shellcheck, contract tests (`npm test -- --project contracts`), bats, `test:bdd:ci-gate` | same |
| `ci.yml` | `isolation` | private-information scan | same, not on PRs from forks |
| `pr-lint.yml` | `pr-policy` | PR title and branches; warnings for the TDD trail, docs fragments and the two allowlists | PRs into `develop` and `main` |
| `e2e.yml` | `e2e-gate` | the required check `e2e`: passes only when `e2e-smoke` (PR into `develop`) or every shard of `e2e-full` (PR into `main`) succeeded | PRs into `develop` and `main` |
| `e2e.yml` | `e2e-release-gate` | the required check `e2e-release` of `main` only: passes only when every shard of `e2e-full` succeeded | ready PRs into `main` |
| `e2e.yml` | `e2e-smoke` | Playwright `@smoke`: desktop without a database, then mobile | PRs into `develop` |
| `e2e.yml` | `nightly` | skips the nightly `e2e-full` when the last successful nightly run tested the same `develop` commit | nightly (02:00 UTC) |
| `e2e.yml` | `e2e-full` | all Playwright tests except `@headed`, in four shards | PRs into `main`, nightly unless `develop` did not change, by hand |
| `e2e.yml` | `merge-reports` | one HTML report of the shards | after `e2e-full` |
| `mutation-pr.yml` | `mutants-in-changed-lines` | mutation tests on changed lines, warning only | PRs into `develop` |
| `mutation.yml` | `mutation` | full mutation run | nightly, by hand |
| `performance.yml` | `performance` | k6 (broken, #296) | by hand, or the PR label `perf-test` |

The checks a PR must pass are listed in `.github/rulesets/`.

**The whole E2E suite runs by itself (#944).** Nobody starts `e2e.yml` by hand before a release:

- **Release gate**: a pull request into `main` (the promotion from `develop`, a hotfix branch, the Release Please PR) runs
  all four shards of `e2e-full` instead of `@smoke`. The Release Please PR runs them too: it only bumps the version
  and the CHANGELOG, but no branch name or title can turn the gate off, and a release is rare. The required check
  `e2e` comes from the job `e2e-gate`, which waits for `e2e-smoke` and `e2e-full`, always runs (`always()`) and fails unless
  the run the PR needs succeeded. A job whose needs failed is otherwise *skipped*, and GitHub counts a skipped required
  check as passing. A docs-only PR into `main` still runs the whole suite.
- **Only a pull request reports `e2e` (#944 review B1).** GitHub also creates a check for a skipped job, under the
  job's name, counts a skipped required check as passing and matches required checks by name. So outside a pull
  request `e2e-gate` is skipped by its `if`: a nightly or manual run never leaves an `e2e` on
  the `develop` head that a promotion PR with the same head would count. `smartCiGating.test.ts` evaluates every job
  name of every workflow per event and allows a required name only from a run that decides it.
- **`e2e-release`, required on `main` only (#944 review S2).** Checks belong to a commit: a PR opened into `develop`
  and retargeted to `main` without a new push keeps its smoke-only `e2e`. Job `e2e-release-gate` reports `e2e-release`
  only on a ready PR into `main`, green only when every shard of `e2e-full` succeeded (`always()`, like `e2e-gate`);
  everywhere else, drafts into `main` included, its `if` skips it, so the required `e2e-release` stays missing.
  GitHub does not evaluate the name of a job its `if` skips: such a check shows the expression text instead (seen on
  #945), never a required name; `smartCiGating.test.ts` checks both forms. The fallback names in the `name`
  expressions (`e2e gate (pull requests only)`, `e2e-release (draft)`, `e2e-release gate (…)`) therefore never show;
  they only keep every evaluated name off the required ones, and the job ids differ from the required names too.
  **Follow-up:** the live `main` ruleset must be updated from `.github/rulesets/main.json` after this change reaches
  `main`; until then `main` requires only `e2e`.
- `develop2main.sh` waits for `e2e` and `e2e-release` in the `pull_request` rows of `gh pr checks --json
  name,event,bucket` (a nightly row on the same commit does not count for that wait), then `--watch`es all checks of
  the PR head, nightly rows included: a failed nightly shard on the same commit still halts the promotion (fail closed).
- A PR into `main` no longer runs the desktop `@smoke` tests without a database (#898): it runs the whole suite
  instead. Accepted: every change reaches `main` through a PR into `develop` that ran them; only a hotfix skips that.
- **Nightly** at 02:00 UTC (03:00 in Brussels in winter) on `develop`. Job `nightly` skips it when the last
  successful nightly run tested the same `develop` commit; when it cannot tell, the suite runs.
- A push to `develop` or `main` starts no E2E run: each follows a pull request that ran it.

**Docs-only and draft pull requests (#934).** `db`, `build` and `e2e-smoke` (behind `e2e`) always run on a pull
request into `develop`, so their required checks always report, but their first step asks `scripts/cicd/lib/changedScope.mjs` (the copy of the base commit, so a PR never
classifies itself) and every later step is skipped when it says so:

- **Docs-only**: every changed file is under `docs/` (except `docs/design/db-schema.sql` and `docs/design/emails/`) or
  is Markdown outside `app/`, `lib/`, `components/`, `context/`, `hooks/`, `public/`, `messages/` and `supabase/`.
  A change under `.github/` or `scripts/cicd/` is never docs-only. Tailwind does not scan `docs/` or Markdown
  (`@source not` in `app/globals.css`), so documentation cannot change the build a docs-only PR skips.
  The checks pass without Supabase, a Next.js build or Playwright. `lint`, `typecheck`, `unit`, `bdd`, `pipeline` (with the
  docs contract tests), `isolation` and `pr-policy` run in full. Any doubt (unknown diff, other event) means a full run.
- **Draft**: the three jobs skip the same steps and report as `db (draft)`, `build (draft)` and `e2e (draft)`, which
  are not the required checks. Marking the PR ready for review (`ready_for_review`) starts the full run.
- **Image**: `docker.yml` (check name `image`, never a required name) builds no image for a docs-only push to
  `develop` when the commit before it got its image.

Tests: `testing/contracts/vitest/ci/changedScope.test.ts`, `testing/contracts/vitest/ci/smartCiGating.test.ts`,
`testing/contracts/vitest/layout/tailwindSources.test.ts`, `testing/bdd/features/cicd/smart-ci-gating.feature`.
