# Git Workflow & Branching Guidelines: Sacred Fire Songs

**Version:** 1.16
**Status:** Living Document
**Date:** Dec 10, 2026

## Changelog

| Version | Date | Description of Changes |
| ----- | ----- | ----- |
| **1.16** | Dec 10, 2026 | Chore 12.1.5 (#944): the required `e2e` check runs the `@smoke` tests on a PR into `develop` and the whole suite in four shards on a PR into `main`. Review fixes: `main` also requires `e2e-release` (whole suite of a ready PR into `main`, in the live ruleset once this reaches `main`). |
| **1.15** | Dec 10, 2026 | #935: the pre-merge checklist says that the contract tests run in the `pipeline` check. |
| **1.14** | Dec 10, 2026 | Branch table (#934): a docs-only push to `develop` builds no image, so it gets no short-SHA tag and `:develop` stays on the previous commit. |
| **1.13** | Dec 8, 2026 | Chore 10.1.19 (#903): the examples name the admin query test and the PR policy test where they are now. |
| **1.12** | Dec 8, 2026 | The lists of required checks name `db` and `isolation`; the pre-merge checklist says which checks the local commands do not cover. |
| **1.11** | Dec 6, 2026 | Chore 9.1 (#821): a new migration is followed by `npm run db:schema` (never a hand edit of `docs/design/db-schema.sql`); the pull request checklist names the regenerated file and the `db` job that checks it. |
| **1.10** | Dec 5, 2026 | Issue #670: Step 5 and the docs-sync list: `/sync-artifacts` writes one session file under `docs/logbook/sessions/`, `/update-doc-changelog` writes a changelog fragment (no version bump on a work branch); the promotion starts with `npm run docs:release` on a `chore/docs-release-<date>` branch. |
| **1.9** | Nov 15, 2026 | Back-merge after a hotfix (#608): a push to `main` runs the copy of `back-merge.yml` on `main`, so the workflow must be on `main` first; manual start with `gh workflow run`; the conflict comment lists the conflicting files; manual conflict procedure. |
| **1.8** | Nov 5, 2026 | `back-merge.yml` opens the back-merge PR `main` → `develop` automatically after every push to `main`; conflicts get the `back-merge-conflict` label (Story 5.1.9). |
| **1.7** | Nov 5, 2026 | Promotion via `scripts/cicd/develop2main.sh` (Story 5.1.8): PR `develop` → `main` with a merge commit, never `--admin`; replaces `preview2prod.sh`. CI and image delivery live in this repo, deployment (CD) does not. |
| **1.6** | Nov 3, 2026 | `develop` publishes images only; deploying them is outside this public repo (`deploy-staging.yml` removed). Enable the isolation git hooks with `git config core.hooksPath .githooks`. |
| **1.5** | Oct 31, 2026 | `develop` deploys to **staging** automatically (`docker.yml` → `:develop` image, `deploy-staging.yml` → restricted SSH deploy on the VPS); no more `:latest` images (Epic 5.1 Phase 3). |
| **1.4** | Oct 31, 2026 | Epic 5.1 Phase 2: branch rulesets as code (`.github/rulesets/main.json`, `develop.json`); `pr-lint.yml` (`pr-policy` check: Conventional Commit title + allowed head → base); `start-issue.sh` validates type/issue number; `dev2preview.sh --dry-run` and correct `sacred-fire-songs-app` image names. |
| **1.3** | Oct 31, 2026 | Script paths updated to the reorganized `scripts/` folder (#274): `scripts/cicd/start-issue.sh`, `scripts/cicd/dev2preview.sh`, `scripts/cicd/preview2prod.sh`; see `scripts/README.md`. |
| **1.2** | Oct 31, 2026 | Unit tests moved to `testing/unit/tests/` (examples updated); pre-merge checklist lists the `ci.yml` checks (Epic 5.1 Phase 1). |
| **1.1** | Oct 30, 2026 | Switch to lightweight **Gitflow** (Epic 5.1, Phase 2): `develop` is the default/integration branch, work branches start from and merge into `develop`, `develop` → `main` via merge commit, `hotfix/*` from `main`. `main` protected by ruleset (PR + `e2e` check, no force-push/delete). `start-issue.sh` branches from `origin/develop` (or `origin/main` for `hotfix`). `preview2prod.sh` flagged as not yet Gitflow-ready. |
| **1.0** | Oct 18, 2026 | Initial version. Adapted from the generic "Git Workflow Sprint 2 Briefing" to the Sacred Fire Songs GitHub Flow (worktrees, squash merges, Release Please, preview → production scripts). |

---

Sacred Fire Songs uses a **lightweight Gitflow** (see [the migration plan](../plans/2026-10-30-gitflow-cicd-migration.md)): `main` = production, `develop` = integration (and the GitHub **default branch**), short-lived `feat|fix|chore|docs/*` branches for work, `hotfix/*` for urgent production fixes. There are no `release/*` branches: versioning and release tags are fully automated by **Release Please** on `main`.

This guide covers the **Git side** of the process (branches, commits, PRs, releases). For environments, the preview server and Docker deployment, see [development-workflow.md](./development-workflow.md).

---

## 1. Branch Roles

| Branch | Role & Purpose | Status |
|---|---|---|
| **`main`** | **Production & releases.** Always builds, always deployable. **Nobody commits here directly** (humans or AI agents). Code lands only via the promotion PR `develop` → `main` (**merge commit**), `hotfix/*` PRs and the Release Please PR. Protected by the *Main Branch Protected* ruleset (`.github/rulesets/main.json`): PR required (merge commit or squash, no rebase), resolved review threads, required checks `lint`, `typecheck`, `unit`, `bdd`, `db`, `build`, `pipeline`, `isolation`, `pr-policy`, `e2e`, `e2e-release` (whole E2E suite of a ready PR into `main`, #944; in the live ruleset once this reaches `main`), no force-push, no deletion, no bypass. Release tags (`v1.6.0`, `v1.7.0`, …) are cut from `main` by Release Please. | 🟢 Stable |
| **`develop`** | **Integration.** Every push publishes `sacred-fire-songs-app:develop` / `-migrator:develop` (+ short SHA) to GHCR, except a docs-only push, which builds no image (#934); where and how those images are deployed is up to each self-hoster and not part of this repo. Default branch. Every work branch starts from `origin/develop` and lands here via a **squash-merged** PR (merge commits only for the `main` → `develop` back-merge). Protected by the *Develop Branch Protected* ruleset (`.github/rulesets/develop.json`, same required checks as `main`). | 🟡 Integration |
| **`feat/<issue>-<desc>`** | New user-facing functionality (e.g. `feat/257-admin-users`). Triggers a **minor** version bump. | 🔵 Working |
| **`fix/<issue>-<desc>`** | Bug fix (e.g. `fix/242-audio-recording-pop`). Triggers a **patch** version bump. | 🔵 Working |
| **`hotfix/<issue>-<desc>`** | Urgent production fix. Starts from `origin/main`, PR into `main` (squash), then `main` is back-merged into `develop`. | 🔴 Urgent |
| **`chore/…`, `docs/…`** | Tooling, scripts, refactors, documentation. Do not trigger a release on their own. | 🔵 Working |
| **`release-please--branches--main`** | Owned by the Release Please bot. Holds the pending `chore(main): release X.Y.Z` PR with the generated `CHANGELOG.md`. **Never commit to it by hand.** | 🤖 Automated |

`develop` collects verified features until they are promoted to `main` together. The **preview environment** still runs any branch against the staging Supabase project for verification before its PR is merged.

> [!TIP]
> Background reading: [Gitflow (+2020 note)](https://nvie.com/posts/a-successful-git-branching-model/), [Conventional Commits](https://www.conventionalcommits.org/) and [Release Please](https://github.com/googleapis/release-please).

---

## 2. Visual Overview

```text
==========================================================================================
One feature from issue to production release
==========================================================================================

main     ──●─────────────────────────────────────────●──────────●──── [TAG: v1.7.0]
           │                                         ▲ merge    ▲ merge   │ back-merge
           │                                         │ commit   │ Release │ main → develop
develop  ──●──────────────────────●──────────────────┘          │ PR      ▼
           │ start-issue.sh       ▲ squash merge (PR)           │       ──●──
           ▼                      │ "feat(admin): …"            │
feat/257-admin-users              │                             │
           ●────●────●────●───────┘                             │
        (empty  (commits, verified on preview)                  │
        title                                                   │
        commit)                                                 │
release-please--branches--main                       ●──────────┘
                              (bot opens/updates "chore(main): release 1.7.0")
```

1. A branch is created from `origin/develop` in its own **worktree** (`.worktrees/issue-<n>`).
2. Work is committed in small Conventional Commits and verified on **preview**.
3. The PR into `develop` is **squash-merged**: the whole branch becomes **one** commit on `develop`, using the **PR title** as its message.
4. To release, a promotion PR `develop` → `main` is merged with a **merge commit** (never squash, or the two branches diverge). The individual squashed `feat:`/`fix:` commits reach `main` intact.
5. Release Please reads those messages, opens/updates the release PR on `main`, and merging it creates the `vX.Y.Z` tag, the GitHub Release and the versioned Docker images.
6. `main` is merged back into `develop` so the version bump (`package.json`, `CHANGELOG.md`, manifest) reaches `develop` too.

---

## 3. Why Commit Messages & PR Titles Matter

1. **The PR title *is* the release note.** Because we squash-merge into `develop`, the PR title becomes the commit that is later promoted to `main`. Release Please parses it to decide the version bump and the changelog section (`feat` → ✨ New features, `fix` → 🐛 Bug fixes, `perf` → ⚡ Performance, `docs` → 📖 Documentation; `chore`/`refactor`/`test`/`build`/`ci` are hidden). A badly formatted title means a missing or wrong release.
2. **Small commits on the branch keep reviews readable.** Commit each logical step (query, component, migration, docs) separately. It makes code review, `git bisect` and the AI logbook (`docs/logbook/`) far easier to follow.

Good commit messages (from this repo's history):

* `feat(admin): implement user overview, details and contributions`
* `fix(scripts): gracefully handle detached HEAD during gh pr merge`
* `chore(scripts): automatically kill local dev servers on successful merge`
* `docs: add Epic 3.6 and Story 3.6.1 for administrative management`

Use `!` or a `BREAKING CHANGE:` footer for breaking changes (e.g. a migration that requires manual action by self-hosters).

---

## 4. Step-by-Step Workflow

### Step 1: Start From an Issue

Never write code without a GitHub Issue. Create one with `/create-issue`, or use `/start-story` to go from user story → branch → plan in one go.

### Step 2: Create the Branch & Worktree

The recommended way is the helper script, run from the **repository root**:

```bash
# scripts/cicd/start-issue.sh <issue-number> <type> <description...>
scripts/cicd/start-issue.sh 261 feat admin song moderation
cd .worktrees/issue-261
```

This:
* fetches and creates branch `feat/261-admin-song-moderation` from `origin/develop` in worktree `.worktrees/issue-261` (type `hotfix` branches from `origin/main` instead),
* symlinks the root `.env.local` into the worktree,
* creates an **empty commit** titled `feat: admin song moderation (#261)`, which serves as the PR title later.

Allowed types are `feat`, `fix`, `chore`, `docs` and `hotfix`; anything else (e.g. `feature`) or a non-numeric issue number is rejected before git is touched (exit 2). The prefixes match the head-branch policy that `pr-lint.yml` enforces.

<details>
<summary>Manual equivalent</summary>

```bash
git fetch origin
git worktree add --no-track -b feat/261-admin-song-moderation .worktrees/issue-261 origin/develop
ln -s ../../.env.local .worktrees/issue-261/.env.local
```
</details>

> [!NOTE]
> Worktrees let several issues (and several AI agent sessions) run side by side without switching branches. The git **stash is shared** between all worktrees, so don't use a bare `git stash`/`git stash pop`; prefer a temporary WIP commit.

### Step 3: Work With Granular, Focused Commits

```bash
git add lib/admin/serverQueries.ts testing/unit/tests/lib/admin/adminQueries.test.ts
git commit -m "feat(admin): add server queries for user contributions"
```

Before each meaningful commit:
* Run the unit tests: `npx vitest run` (or a single file: `npx vitest run testing/unit/tests/lib/admin/adminQueries.test.ts`).
* Keep docs in sync (see `CLAUDE.md`):
  * new `supabase/migrations/*.sql` → regenerate `docs/design/db-schema.sql` with `npm run db:schema` (`/update-schema`); the file is generated, never edited by hand and without a changelog fragment,
  * changed versioned `docs/**` files → add a changelog fragment, no version bump (`/update-doc-changelog`); the logbook goes into one new `docs/logbook/sessions/…` file (`/sync-artifacts`); see `docs/guides/development-workflow.md` §7,
  * code changes → reflect them in `docs/design/application-analysis&design.md`.

Run a local server per issue on its own port: `3<issue#>` for `next dev`, `4<issue#>` for a production build (e.g. `4261`).

**Keeping the branch up to date:** if `develop` moved on while you were working, merge it in (no force-push needed, and the squash merge hides the merge commit anyway):

```bash
git fetch origin
git merge origin/develop
```

### Step 4: Verify on Preview

```bash
scripts/cicd/dev2preview.sh
```

Pushes the branch, triggers the `docker.yml` build of `ghcr.io/demeesterroeland/sacred-fire-songs-app` / `-migrator` (tagged with the branch name **and** the rolling `:preview` tag) and waits for it. `--dry-run` only prints the image names. The script refuses `main` and `develop`. Then update the preview server and test the feature there. See [development-workflow.md §2–3](./development-workflow.md#2-the-preview-environment-dev2preview).

### Step 5: Sync Artifacts & Open the Pull Request

1. Run `/sync-artifacts` and **commit the session file** (`docs/logbook/sessions/…`) on the branch, plus the changelog fragments of `/update-doc-changelog`. Never edit the generated `master-*.md` files.
2. Open the PR to `develop` (hotfixes: `--base main`):

   ```bash
   gh pr create --base develop --fill-first
   ```

   `--fill-first` takes the title from the first commit (the one created by `start-issue.sh`). Double-check that the title is a valid Conventional Commit and that the body contains `Closes #<issue>`.
3. Opening the PR triggers the required checks: `ci.yml` (`lint`, `typecheck`, `unit`, `bdd`, `db`, `build`, `pipeline`, `isolation`), `pr-lint.yml` (`pr-policy`) and `e2e.yml` (`e2e`: the `@smoke` tests on a PR into `develop`, the whole suite in four shards on a PR into `main`; a PR into `main` also gets `e2e-release` from the same whole-suite run, which a PR retargeted from `develop` never has, #944). The k6 performance tests (`performance.yml`) only run when the PR gets the `perf-test` label.

   **`pr-policy`** fails when the title is not a Conventional Commit (`<type>(<scope>): <description>`, type one of `feat`, `fix`, `perf`, `docs`, `chore`, `refactor`, `test`, `build`, `ci`, `style`, `revert`) or when the branches break the Gitflow rules:

   | Into | Allowed head branches |
   |---|---|
   | `develop` | `feat/…`, `fix/…`, `chore/…`, `docs/…`, `dependabot/…`, `main` (back-merge) |
   | `main` | `develop` (release), `hotfix/…`, `release-please--branches--main…` |

   Editing the PR title re-runs the check. Logic and tests: `scripts/cicd/lib/prPolicy.mjs`, `testing/contracts/vitest/ci/prPolicy.test.ts`.

### Step 6: Merge Into `develop`, Then Promote to Production

Only after the feature has been verified on preview **and** the project owner has explicitly confirmed it, squash-merge the PR into `develop`:

```bash
gh pr merge <pr> --squash
```

To release, first **release the docs fragments** through a PR into `develop` (`npm run docs:release` on a `chore/docs-release-<date>` branch: it assigns the versions and rebuilds the logbook masters, see `docs/guides/development-workflow.md` §7); the promotion script stops while fragments are pending. Then run the promotion script. It opens (or reuses) the PR `develop` → `main`, waits for its checks, asks for your confirmation and merges it with a **merge commit**; then it merges the Release Please PR, which creates the `vX.Y.Z` tag and GitHub Release:

```bash
scripts/cicd/develop2main.sh --dry-run                       # show what would happen
scripts/cicd/develop2main.sh --notes-file .brain/release-summary.md
```

The script never uses `--squash`, `--admin`, `--auto` or `--delete-branch` (`develop` is long-lived). `--skip-release` stops after the promotion merge; `--yes` skips the confirmation prompts once the owner has approved. The manual equivalent:

```bash
gh pr create --base main --head develop --title "chore(release): promote develop to main"
gh pr merge <promotion-pr> --merge          # merge commit, never --squash
gh pr merge <release-please-pr> --merge     # creates the vX.Y.Z tag
gh pr merge <back-merge-pr> --merge        # PR opened by back-merge.yml; merge commit keeps the release commit + tag reachable
```

After every push to `main`, `.github/workflows/back-merge.yml` opens (or updates) the back-merge PR `main` → `develop` itself. It never merges it: you merge it with a merge commit once its checks pass. If `main` does not merge cleanly it gets the `back-merge-conflict` label; resolve on a `chore/…` branch from `develop` that merges `origin/main`.

A push to `main` runs the copy of `back-merge.yml` that is **on `main`**, not the one on `develop`. Release 1.7.1 (#608) is an example: the hotfix reached `main` before the workflow was promoted there, so no back-merge PR was opened and the back-merge had to be done by hand. If `back-merge.yml` is on `main` but no back-merge PR appears after a push to `main`, start the workflow by hand:

```bash
gh workflow run back-merge.yml --ref main
```

If the workflow is not on `main` yet, `gh workflow run` fails (the workflow is not found), so do the back-merge by hand with the steps below. If the back-merge PR has the `back-merge-conflict` label, its comment (one per PR, updated on later pushes) lists the conflicting files. Resolve them like this:

```bash
git switch -c chore/back-merge-vX.Y.Z origin/develop
git merge origin/main                       # resolve the listed files, keep both sides where they differ
git commit                                  # the merge commit
git push -u origin chore/back-merge-vX.Y.Z
gh pr create --base develop --title "chore: back-merge main (vX.Y.Z) into develop"
gh pr merge <pr> --merge                    # merge commit, never --squash
```

Once that PR is merged, `main` is no longer ahead of `develop` and the automatic back-merge PR has nothing left to merge. Close it.

Never create version tags or edit `CHANGELOG.md` by hand; Release Please owns both.

### Step 7: Deploy & Clean Up

1. Deploy the **explicit version tag** (never `:latest`), as printed by the script. How and where is up to each self-hoster: this repository builds, tests and publishes images (CI) but contains no deployment (CD).
2. Remove the finished worktree and local branch, from the repository root:

   ```bash
   git worktree remove .worktrees/issue-261
   git branch -D feat/261-admin-song-moderation   # -D: squash merges aren't seen as "merged" by git
   git fetch --prune
   git pull --ff-only origin develop
   ```

---

## 5. Golden Rules

* 🚫 **Never commit directly to `main` or `develop`**, not even a typo fix. Always branch first.
* 🚫 **Never commit to the Release Please branch** or create release tags manually.
* 🚫 **Never merge without preview verification** and explicit confirmation by the project owner. AI agents do not merge PRs or close issues on their own.
* ✅ **One issue = one branch = one PR = one squash commit on `develop`.**
* ✅ **`develop` → `main` always with a merge commit**, and back-merge `main` → `develop` after every release.
* ✅ **PR titles follow Conventional Commits**, because they drive versioning and the changelog.
* 🚫 **No deployment details in this public repo** (hosts, server paths, deploy workflows, deploy secrets). Enable the guard once per clone: `git config core.hooksPath .githooks`; it reads its pattern list from `~/.config/sfs/denylist`.

---

## 6. Pre-Merge Checklist

- [ ] **Tests green locally**: `npm test`, `npm run test:bdd:unit`, `npm run lint`, `npm run typecheck` and `npm run build` pass. They cover the required `ci.yml` checks `lint`, `typecheck`, `unit`, `bdd` and `build`; CI also requires `db`, `pipeline` and `isolation`. The contract tests that `npm test` includes run in the `pipeline` check (#935).
- [ ] **Database**: `docs/design/db-schema.sql` is regenerated (`npm run db:schema`) with every new migration; the `db` job fails on any difference.
- [ ] **Docs in sync**: acceptance criteria in `docs/logbook/epic&user stories.md` verified; `application-analysis&design.md` updated; touched docs have a bumped version + changelog entry.
- [ ] **Logbook committed**: `/sync-artifacts` ran and `docs/logbook/` changes are committed on the branch.
- [ ] **Verified on preview** against the staging Supabase project.
- [ ] **PR ready**: Conventional Commit title, correct base branch (`pr-policy` green), `Closes #<issue>` in the body, E2E smoke green.
- [ ] **After release**: the `vX.Y.Z` tag and GitHub Release exist, and production runs that explicit version.
