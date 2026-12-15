# Sacred Fire Songs – Agent Instructions

Canonical instructions for every AI coding agent (Codex, Copilot, Cursor, OpenCode, Gemini, Claude, ...).
`CLAUDE.md` imports this file and `GEMINI.md` is a symlink to it: edit **this** file only.

## Public Repo Isolation (CRITICAL)

This repository is **public open source**. Anyone may self-host it. The maintainer's own preview and production environments are private examples and are **not part of this project**.

- **Never** write private hostnames, domains, IPs, server paths, stack names, hosting-provider names or the private infra repo's name anywhere in this repo: code, workflows, tests, docs, logbook, plans, issues, PR text or commit messages. Use placeholders (`<staging-host>`, `<server>`).
- **Never** add deploy workflows, SSH keys, GitHub Environments or deployment secrets here. CI only builds, tests and publishes public images to GHCR.
- Ops work (server changes, deploys, stack config, deploy decisions) is documented in the maintainer's **private infra repo**, not in `docs/logbook/` or `docs/plans/`. If a session touches both, write the ops part there.
- **Allowed**: unit tests, Playwright E2E tests, local Supabase dev setup, generic self-hosting documentation.
- Enforcement is automated and fails closed: `scripts/dev/isolation-guard.sh` runs as `.githooks/pre-commit` and `.githooks/commit-msg` (enable with `git config core.hooksPath .githooks`), as a Claude Code `PreToolUse` hook, and as the required `isolation` CI job. It reads its pattern list from `~/.config/sfs/denylist` (CI: the `ISOLATION_DENYLIST` secret) — that list must never be committed here. If the guard blocks you, do not work around it; move the content to the private repo.
- Server operations (`ssh`, `scp`, `rsync` to a host, remote `docker`) belong in the private infra repo's own session. In Claude Code, `scripts/dev/ops-guard.sh` asks for confirmation before such a command runs from this repo (#630); a declined prompt means: do it from the infra repo.

## Branches and Merging (CRITICAL)

- **Never** commit directly to `main` or `develop`. For **every** change (including typos and one-liners), create a branch: `feat/…`, `fix/…`, `chore/…`, or `docs/…` from `origin/develop`, and open a PR into `develop`. No exceptions, even for "just fix it quickly".
- `main` is updated **only** by promoting `develop` (merge commit) or a `hotfix/*` branch.
- **Never** merge a PR without explicit, unambiguous permission from the user. Ask the user to verify the change before it is promoted to `main`.
- **Never** close issues unless the user explicitly says so.

## Documentation Sync Policy

All project artifacts must stay 100% synchronized with the codebase.

- Every code change must be reflected in `application-analysis&design.md`.
- Before completing a task, verify the implementation against acceptance criteria in `epic&user stories.md`.
- If a UI screen is modified, compare against the visual description in `docs/design/screens/screen*.html` mockups.
- Propose specific edits to inconsistent files as soon as discrepancies are found.
- Record significant changes to `application-analysis&design.md` and related docs in a changelog fragment (no version bump on a work branch).
- **Definition of Done**: A task is not "Done" until documentation, tests, and code are in 100% alignment.

## Artifact Synchronization Policy

Agents do NOT retain memory across conversations. To avoid data loss:

| Artifact | Strategy |
| :--- | :--- |
| `docs/logbook/sessions/YYYY-MM-DD-<issue>-<slug>.md` | **ONE NEW FILE per session** (`## Tasks`, `## Walkthrough`, `## Time`); this and a story fragment is all a work branch writes to the logbook |
| `master-tasks.md`, `master-walkthrough.md`, `master-timetracking.md` | **GENERATED** (`npm run docs:logbook`): frozen history + marker line + the session files in date order + the computed time total. **Never edit them on a work branch.** |
| `docs/logbook/stories.d/<issue>-<slug>.md` | **ONE NEW FILE per new story** (story id, issue, epic, status, table cells, design progress bullet). **Never** append a new row to a story table or a new progress bullet by hand; format: `docs/logbook/stories.d/README.md` |
| `docs/**/changelog.d/<issue>-<slug>.md` | **ONE NEW FILE per changed versioned docs file and change** (target file, date, description; **no version number**) |

Implementation plans live in `docs/plans/YYYY-MM-DD-<feature>.md`.

- At the start of a session, **READ** files in `docs/logbook/` (and the newest files in `docs/logbook/sessions/`) to initialize context.
- Run `/sync-artifacts` at the end of the session: it writes the session file. Commit it on the feature branch **before** opening the PR; never push logbook files directly to `develop` or `main`.
- Why: parallel branches that append to the same masters or take the same next version number conflict on every merge. Two branches that add two different files never do. The masters, the version numbers and the new story rows and bullets are produced once per release by `npm run docs:release` (on a `chore/docs-release-<date>` branch merged into `develop` before `scripts/cicd/develop2main.sh` promotes it; the script stops while fragments are pending). Format and rules: `docs/logbook/sessions/README.md`, `docs/guides/development-workflow.md` §7.
- Status of a story is **one line of its own**: the bracket in its story header (`**Story 3.6.3: [Implemented]**`) and one bullet per story in the design document progress list, never a shared sentence like "Stories 3.6.1, 3.6.3 are implemented". A status change of an existing story stays in place; a **new** story table row or progress bullet comes from `docs/logbook/stories.d/`. Keep a line between the status lines of different stories: git also reports a conflict for changes on adjacent lines.
- Never overwrite any logbook file with an empty or partial list. The `pr-policy` job warns (never fails, `DOCS_GUARD_STRICT=1` makes it fail) when a work branch edits a generated master or a version header, or adds a story table row or progress bullet by hand.

## Glob-Triggered Rules

### When modifying `docs/**/*.{md,sql,html}`
1. **Do not** touch the `**Version:**` header, the `**Date:**` line or the changelog table of a versioned file on a work branch.
2. Add a changelog fragment `docs/<area>/changelog.d/<issue>-<slug>.md` (one per change; `file:` target path, `date:` YYYY-MM-DD, description, **no version number**; see `/update-doc-changelog`). `npm run docs:release` assigns the versions, writes the changelog rows and sets the header version and date when `develop` is promoted to `main`.
3. A brand-new docs file starts with `**Version:** 1.0` and a first changelog row (no fragment needed).

### When modifying `supabase/migrations/*.sql`
1. Regenerate `docs/design/db-schema.sql` with `npm run db:schema` (needs Docker, about a minute) and commit the result. The file is **generated** from the migrations: never edit it by hand, never give it a changelog fragment, a version or a date. CI regenerates it in the `db` job and fails on any difference.
2. The migrations stay the only way to install or upgrade a database; the file is a reference to read. When a merge conflicts in it, take either side, merge the migrations, then run `npm run db:schema` again; never resolve it by hand.
3. A new table with row-level security also gets the suspension write guard: `SELECT public.fn_suspension_write_guard_policies('public.<table>');` (a `@seed` scenario fails without it).

## Local Server Ports

- Ports derive from the GitHub issue number of the branch: dev server (`npm run dev`) on `3<issue>`, production build / Playwright build server (`npm run build && npm run start`, `PORT=`) on `4<issue>`. Example: issue #245 → dev `3245`, build `4245`.
- Check the port first with `ss -ltnp | grep ":<port> "` (`lsof` can miss a listening `next-server`). Only use another port if that one is busy, and say so.

## Database Environments

- **Development**: the local Supabase CLI stack (`npx supabase start`, `http://127.0.0.1:54321`) via `.env.local` (`NEXT_PUBLIC_SUPABASE_URL_DEV`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY_DEV`).
- **Testing (E2E)**: the isolated test database configured in `.env.test`.
- Never point development or test tooling at a production database.

## Supabase Patterns

- Use `.maybeSingle()` (not `.single()`) when a row may not exist — `.single()` returns 406 if zero rows match.
- Server-side queries belong in `lib/*/serverQueries.ts`; import `createClient` from `@/lib/supabase/server`.
- Only import server queries from Server Components or Server Actions (never from client components).

## Testing Pyramid, TDD & BDD

Always follow **Test-Driven Development (TDD)** and **Behavior-Driven Development (BDD)** structured by the project's **Testing Pyramid**:

**Where a test goes, how to run it and which CI job runs it: [`TESTING.md`](TESTING.md)** (detailed rules: [`testing/test-rules.md`](testing/test-rules.md)). Keep it true: its contract test fails on a name that does not exist.

- **TDD First:** Write the failing test or executable specification before writing implementation code.
- **Red → green commits (mandatory):** the branch history must show the TDD cycle, one behaviour at a time:
  1. **Red:** add one failing test (Vitest, BDD scenario + steps, schema/contract test). Run it and check it fails *for the expected reason* (an assertion, not a typo or import error). Commit only the test: `test(<scope>): red – <behaviour>`.
  2. **Green:** write the smallest change that makes it pass. Run the test plus the affected suites (`npx tsc --noEmit`, `npm run lint`, related Vitest / `test:bdd:*`). Commit only when green: `feat|fix(<scope>): green – <behaviour>`.
  3. **Refactor (optional):** clean up with everything still green: `refactor(<scope>): …`.
  4. Repeat for the next behaviour. Do not batch several behaviours into one red or one green commit.
  - A migration follows the same cycle: the `@seed` scenario or schema test is the red commit, the migration plus the regenerated `db-schema.sql` the green one.
  - Docs, logbook and i18n-only updates go in their own commits (`docs(…)`, `chore(…)`), after the green they belong to.
  - Never collapse the cycle: no local squash, amend or force-push that merges a red commit into its green one. The PR keeps the trail; the squash merge into `develop` is fine.
  - Push after a green commit (CI on a red head fails by design). Never bypass hooks with `--no-verify`.
  - Exempt: pure docs, config, CI and dependency changes, and refactors fully covered by existing tests. Say so in the PR description with a line `TDD: exempt – <reason>` (the `pr-policy` trail check looks for it, case-insensitive; the reason is required).
  - Review fixes follow the same cycle: a finding that is a bug gets a red test first.
- **BDD Gherkin Specifications:** Feature files in `testing/bdd/features/<domain>/` define user-visible behavior. Scenarios are tagged `@unit` (L2, in-memory/test-doubles via `npm run test:bdd:unit`), `@seed` (L4, against local Supabase via `npm run test:bdd:seed`), or `@e2e` (L5 Playwright).
- **Testing Pyramid Layers:**
  1. **Layer 1 (L1) Static Quality:** TypeScript typecheck (`npx tsc --noEmit`) and ESLint (`npm run lint`).
  2. **Layer 2 (L2) Unit & Service Contract Tests:** Fast, in-memory Vitest unit tests in `testing/unit/tests/` and fast BDD steps.
  3. **Layer 3 (L3) Component Tests:** RTL / Vitest component-level interaction tests where applicable.
  4. **Layer 4 (L4) Integration & API / Contract Tests:** Subsystem contracts, migrations, server actions.
  5. **Layer 5 (L5) End-to-End (E2E):** Real-browser Playwright specs in `testing/e2e/tests/` verifying user journeys and smoke paths.
- Vitest collects two trees: unit and component tests in `testing/unit/tests/`, checks on the repo itself (workflows, docs, layout, migrations) in `testing/contracts/vitest/`. Playwright specs live in `testing/e2e/` and never run under Vitest.
- BDD: `npm run test:bdd:unit` (no database), `npm run test:bdd:seed` (local Supabase). Gitflow pipeline contracts: `npm run test:bdd:ci` / `test:bdd:ci-gate`, bats via `npm run test:scripts`.
- CI (`.github/workflows/ci.yml`) runs `lint`, `typecheck`, `unit`, `bdd`, `db`, `build`, `pipeline` and `isolation` on every PR into `develop`/`main` and every push to those two branches (a push to another branch without a PR runs no CI; a PR into an epic integration branch such as `feat/<epic>` gets no CI either, so start it by hand with `gh workflow run ci.yml --ref <branch>` before merging into that branch). The Vitest contract tests run in `pipeline`, not in `unit` (#935). On a docs-only or draft PR into `develop`, `db`, `build` and `e2e` skip their heavy steps (`scripts/cicd/lib/changedScope.mjs`, #934; a PR into `main` skips only `db` and `build`, and runs the whole E2E suite for `e2e` and `e2e-release` once ready, #944); a draft reports them as `<check> (draft)`, so the required checks wait until the PR is marked ready for review. `pr-lint.yml` (`pr-policy`) checks every PR into `develop`/`main`: Conventional Commit title and Gitflow head → base (work branches → `develop`; `develop`/`hotfix/*` → `main`). It also warns (annotation + step summary, never fails) when a PR touching `app/`, `lib/`, `components/` or `supabase/` has no `test(<scope>): red – …` commit before its first `green – …` commit and no `TDD: exempt – <reason>` line in the description (logic: `scripts/cicd/lib/tddTrail.mjs`). Branch rulesets live in `.github/rulesets/*.json`. `npm run lint` caps warnings (`--max-warnings`); never raise the cap, lower it when you remove warnings.

## Internationalization (i18n) Policy

- **Zero Hardcoded UX Strings:** Never hardcode user-facing copy in components, dialogs, forms, toasts, badges, or buttons.
- **Immediate Translation Sync:** When adding or updating UX copy, **always** register the keys using `useLocale()` / `t(...)` and update **every locale file** in `messages/` — currently 8: `en.ts`, `nl.ts`, `es.ts`, `it.ts`, `ru.ts`, `qu.ts`, `fr.ts`, `pt.ts` (source of truth: `SUPPORTED_LOCALES` in `lib/i18n/index.ts`; `useLocale` comes from `@/context/LocaleContext`).
- Ensure fallback behavior is clean and date/time formatters use `LOCALE_DATE_TAGS[locale]`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
