# Chore 12.1.5, #944: the full E2E suite runs nightly and as the release gate

## Tasks

- [x] Red → green: no full E2E run on a push to `main` (push trigger and Release Please commit check removed)
- [x] Red → green: the whole suite is the required `e2e` check on a ready pull request into `main`; gate job `e2e` with `always()` that fails unless the needed run succeeded; smoke job renamed `e2e-smoke` (pull requests into `develop` only)
- [x] Red → green: nightly at 02:00 UTC on `develop`, job `nightly` skips it when the last successful nightly run tested the same commit (fail closed)
- [x] Red → green: `develop2main.sh` merges the promotion and Release Please PRs only after the required `e2e` check passed
- [x] Docs: TESTING.md, development-workflow §4 (no manual run), git-workflow, design document §6.3/§6.6, scripts/README, changelog fragments
- [ ] CI green, owner review and merge; the pull-request-into-`main` behaviour is proven live at the next promotion

## Walkthrough

The owner never starts workflows by hand, so the manual `gh workflow run e2e.yml --ref develop` step before a promotion is gone. The whole Playwright suite now runs in two places by itself: on every ready pull request into `main` (promotion, hotfix, Release Please) as the required `e2e` check, and nightly at 02:00 UTC (03:00 Brussels winter time) on `develop`.

Required check without a false green: a job whose `needs` failed or were cancelled is skipped, and GitHub counts a skipped required check as passing. So the check `e2e` now comes from a small gate job `e2e` that needs `e2e-smoke` and `e2e-full`, runs with `if: always()` on every pull request, and has one step (also `always()`) that reads the base branch, the draft flag and the need results from `env` and fails unless the run that pull request needs ended `success`: every shard into `main`, the smoke run into `develop`; any other base fails. A draft keeps reporting `e2e (draft)`. The contract tests run that step script with every combination of results, so the verdict itself is tested, not only its text. Only the gate job reports the name `e2e`; the rulesets are unchanged.

Decisions: the Release Please PR runs the whole suite too (no exception keyed on a branch name or title that another PR could claim; a release is rare). A docs-only pull request into `main` also runs the whole suite (the classifier only gates `e2e-smoke`). The nightly skip asks `gh run list --workflow e2e.yml --event schedule --status success --branch develop` in a schedule-only job with `actions: read` at job level; no run, a new commit or any API error runs the suite. The push trigger on `main` is gone: docker.yml, release-please.yml and back-merge.yml do not depend on an e2e.yml run.

`develop2main.sh`: the gate job starts only after the four shards, so `gh pr checks --watch` can return before `e2e` exists. The script now also polls the `e2e` bucket (30 polls) and halts on fail, cancel, skipping or no report.

Assumption for the owner: the pull-request-into-`main` path (gate job plus shards) can only be proven live at the next promotion.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-10 | **Chore/CI (Chore 12.1.5, #944)**: release gate and nightly full E2E suite, gate job contracts, develop2main e2e wait, docs. (estimate) | 3.0 |
