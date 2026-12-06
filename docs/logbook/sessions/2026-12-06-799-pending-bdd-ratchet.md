# Chore 10.1.16, #799: shrink-only ratchet for pending BDD scenarios

## Tasks

- [x] Red → green: count pending/undefined scenarios, fail on new ones, fail when the baseline was not lowered, CLI that fails closed
- [x] Red → green: CI runs the ratchet after the `unit` and `seed` profiles; committed baseline
- [x] Testing guide, scripts README, design §6.6 and changelog fragment
- [ ] CI green, owner review and merge
- [ ] Burn down the 60 scenarios (later PRs)

## Walkthrough

Only the first step of #799. `scripts/cicd/lib/bddPendingRatchet.mjs` reads the Cucumber JSON report (new `json:` formatter on the `unit` and `seed` profiles) and compares it with `testing/bdd/pending-baseline.json`: 47 `unit` and 13 `seed` scenarios, as measured on `develop` (unit locally, seed from the latest `db` job log).

Scenarios are identified by feature path and name, without line numbers, so editing a feature file does not count as a new pending scenario; outline examples are counted one by one. Swapping one pending scenario for another fails too.

Limits: a PR can still raise the baseline by editing the JSON file, which is visible in review. `ci-gate` is already strict; `strict` stays `false` elsewhere until the counts reach 0.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore/Tests (#799)**: pending-scenario ratchet, CI wiring, docs. (estimate) | 0.75 |
