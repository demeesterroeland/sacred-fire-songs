# Chore 12.1.2, #933: move the full E2E run off every develop push

## Tasks

- [x] Red → green: contract test and `@ci-contract` scenario (`e2e-full-suite.feature`) for push to `main`, none on push to `develop`, and the new concurrency rule
- [x] `e2e.yml`: push trigger `develop` → `main`; only pull request runs cancel an older run; job ids and rulesets unchanged
- [x] Docs: `TESTING.md`, design document §6.3 / §6.6 with changelog fragment, header of `testing/e2e/nightly-only.txt`
- [ ] CI green, owner review and merge

## Walkthrough

The full suite (four shards plus the merged report) ran on every push to `develop`, although every pull request into `develop` already passes the required `e2e` smoke check. It now runs nightly, by hand and on push to `main`. `AGENTS.md`, the development workflow guide and the Git workflow guide made no statement about this run, so they did not change.

Concurrency: a run on `main` is no longer cancelled by a newer one. It waits in the same group, so a promotion and the release commit that follows it do not run eight shards at once; GitHub keeps only the newest waiting run.

For the owner: the promotion PR `develop` → `main` used to show the full-suite result of the `develop` push on the same commit. It does not any more. The full run now starts after the merge into `main`; for a result before the promotion, use the last nightly run or start the workflow by hand on `develop`.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-09 | **Chore / CI (#933)**: full E2E run nightly and on `main` instead of on every `develop` push. (estimate) | 0.5 |
