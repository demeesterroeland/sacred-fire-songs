# Chore 12.1.5, #944: the full E2E suite runs nightly and as the release gate

## Tasks

- [x] Red → green: no full E2E run on a push to `main` (push trigger and Release Please commit check removed)
- [x] Red → green: the whole suite is the required `e2e` check on a ready pull request into `main`; gate job `e2e` with `always()` that fails unless the needed run succeeded; smoke job renamed `e2e-smoke` (pull requests into `develop` only)
- [x] Red → green: nightly at 02:00 UTC on `develop`, job `nightly` skips it when the last successful nightly run tested the same commit (fail closed)
- [x] Red → green: `develop2main.sh` merges the promotion and Release Please PRs only after the required `e2e` check passed
- [x] Docs: TESTING.md, development-workflow §4 (no manual run), git-workflow, design document §6.3/§6.6, scripts/README, changelog fragments
- [x] Review B1, red → green: the gate job is `e2e-gate`; outside a pull request it is skipped as `e2e gate (pull requests only)`, never `e2e`; every job name of every workflow is evaluated per event in the contract
- [x] Review S2 (owner decision), red → green: `main` also requires `e2e-release`, reported only by job `e2e-release` on a ready pull request into `main` and green only when every shard succeeded
- [x] Review S1, red → green: `develop2main.sh` counts only the `pull_request` rows of `e2e` and `e2e-release`, waits up to 90 minutes, then `--watch`es the rest; the Release Please PR waits the same way
- [x] Review nits: docs-only wording (into `develop` only), `nightly-only.txt` header, #898 decision in design doc §6.6, changelog fragments extended
- [ ] CI green, owner review and merge; the pull-request-into-`main` behaviour is proven live at the next promotion
- [ ] After this reaches `main`: update the live `main` ruleset from `.github/rulesets/main.json` (owner approval); until then `main` requires only `e2e`

## Walkthrough

The owner never starts workflows by hand, so the manual `gh workflow run e2e.yml --ref develop` step before a promotion is gone. The whole Playwright suite now runs in two places by itself: on every ready pull request into `main` (promotion, hotfix, Release Please) as the required `e2e` check, and nightly at 02:00 UTC (03:00 Brussels winter time) on `develop`.

Required check without a false green: a job whose `needs` failed or were cancelled is skipped, and GitHub counts a skipped required check as passing. So the check `e2e` now comes from a small gate job `e2e` that needs `e2e-smoke` and `e2e-full`, runs with `if: always()` on every pull request, and has one step (also `always()`) that reads the base branch, the draft flag and the need results from `env` and fails unless the run that pull request needs ended `success`: every shard into `main`, the smoke run into `develop`; any other base fails. A draft keeps reporting `e2e (draft)`. The contract tests run that step script with every combination of results, so the verdict itself is tested, not only its text. Only the gate job reports the name `e2e`; the rulesets are unchanged.

Decisions: the Release Please PR runs the whole suite too (no exception keyed on a branch name or title that another PR could claim; a release is rare). A docs-only pull request into `main` also runs the whole suite (the classifier only gates `e2e-smoke`). The nightly skip asks `gh run list --workflow e2e.yml --event schedule --status success --branch develop` in a schedule-only job with `actions: read` at job level; no run, a new commit or any API error runs the suite. The push trigger on `main` is gone: docker.yml, release-please.yml and back-merge.yml do not depend on an e2e.yml run.

`develop2main.sh`: the gate job starts only after the four shards, so `gh pr checks --watch` can return before `e2e` exists. The script now also polls the `e2e` bucket (30 polls) and halts on fail, cancel, skipping or no report.

Review fixes (#945). **B1:** GitHub creates a check run for a skipped job too, under the job's name. The schedule run left a skipped `e2e` on the develop head, and GitHub counts skipped as passing and matches by name, so a promotion PR with that head had `e2e` satisfied before its own gate reported. The gate job is now `e2e-gate`, with a name that is `e2e` only on a ready pull request (`e2e (draft)` on a draft, `e2e gate (pull requests only)` elsewhere). The contract now has a small evaluator for the GitHub expressions in job names (`evaluateExpression`, `checkNameFor`, `eventContexts` in `testing/support/workflowContract.ts`) and checks every job of every workflow for every event: `e2e.yml` reports a required name only on a ready pull request, `pr-lint.yml` on any pull request, `ci.yml` also on push and dispatch (full runs there). **S2:** a pull request into `develop` retargeted to `main` without a new push keeps its smoke-only `e2e`. The owner chose a second check: job `e2e-release` (needs `e2e-full`, `always()` on a ready pull request into `main`, fails unless every shard succeeded) and `main.json` requires it; `e2e` keeps reporting the same whole-suite result into `main`, so the develop ruleset is unchanged. The live ruleset is changed only after this reaches `main`. **S1:** `gh pr checks --json` returns one row per check and event (#927 had a skipped push `e2e` next to the passed pull request one). The script now asks for `name,event,bucket`, keeps only `pull_request` rows, treats a missing row as pending, polls before `--watch` (which can return before the gate jobs register) and waits 90 minutes by default. The bats stub returns realistic rows and applies the script's `--jq` with `jq`. Seen live on #945 after the push: GitHub does not evaluate the name of a job its `if` skips; the skipped `e2e-release` check showed the expression text. Safe (never a required name), so the contract now also checks that skipped form for every job with a job-level `if` (one older exception: `isolation` on fork pull requests). Accepted: pull requests into `main` no longer run the desktop smoke without a database (#898), since every change passed it on its way into `develop`.

Assumption for the owner: the pull-request-into-`main` path (gate job plus shards) can only be proven live at the next promotion.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-10 | **Chore/CI (Chore 12.1.5, #944)**: release gate and nightly full E2E suite, gate job contracts, develop2main e2e wait, docs. (estimate) | 3.0 |
| 2026-12-10 | **Chore/CI (Chore 12.1.5, #944)**: review fixes on #945: per-event check names (`e2e-gate`), `e2e-release` on main, develop2main pull_request rows, docs. (estimate) | 2.0 |
