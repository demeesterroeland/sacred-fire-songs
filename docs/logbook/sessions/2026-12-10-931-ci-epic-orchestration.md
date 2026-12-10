# Epic 12.1, #931: orchestration of the fast, tiered CI/CD pipeline

## Tasks

- [x] Wave 1: #932 (`ci.yml` push only on `develop` and `main`, PR #936) and #933 (`e2e-full` nightly, by hand and on `main`, PR #937), each with an independent cross-model review
- [x] Wave 2: #934 (docs-only and draft PR gating, PR #938) and #935 (Vitest `unit` and contract tests in parallel, PR #940), each reviewed and re-reviewed after fixes
- [x] Follow-up #941 for two stale `@ci-contract` scenarios, opened as a draft PR to check #934 on GitHub
- [x] This logbook file as a docs-only PR, to check that #934 skips the heavy steps on GitHub
- [ ] Close epic #931 once both live checks hold

## Walkthrough

The epic ran as two waves of two parallel stories. Each story was written by one Claude model in its own worktree (red → green commits, PR into `develop`) and reviewed by the other model before the owner approved the merge.

Review outcomes and owner decisions:

- #932: PRs into an epic integration branch get no CI any more; `AGENTS.md` now says to start it by hand (`gh workflow run ci.yml --ref <branch>`).
- #933: the docker step that waited for `e2e.yml` on `main` had never run; with `e2e-full` on `main` it would have held every image build for the sharded suite. Owner chose to remove it (image gating moves to #699). `e2e-full` also skips the Release Please commit, and the promotion checklist runs the full suite on `develop` by hand before `develop2main.sh`.
- #934: the first review found that the classifier could classify its own change, weak contract tests, a docker job reporting the required name `build`, and Tailwind reading `docs/`. All fixed; a crashing base classifier now gives a full run instead of red checks.
- #935: owner chose to run the contract tests as a step in `pipeline` instead of a new required `contracts` job, so the rulesets did not change.

CI timing after the epic: the `unit` coverage step went from 134–151 s to about 80 s; docs-only PRs skip Supabase, the Next.js build and Playwright; draft PRs report `db (draft)`, `build (draft)` and `e2e (draft)` until they are marked ready.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-10 | **Chore/CI (Epic 12.1, #931)**: orchestration of four stories, reviews, review fixes, merges and live checks. (estimate) | 2.0 |
