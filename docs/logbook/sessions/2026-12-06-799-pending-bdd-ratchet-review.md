# Chore 10.1.16, #799: review fixes on the pending-scenario ratchet

## Tasks

- [x] Red → green: example rows of a scenario outline have their own id (a swap within one outline fails)
- [x] Red → green: replacement baseline entry on a rename; clear error for a report that is not a list; pending hook locked in
- [x] Red → green: `pr-policy` warns when a baseline count goes up
- [x] Red → green: `@ci-contract` scenario for "A new pending scenario fails CI" in the strict `ci-gate` profile
- [x] Red → green: the `db` job uploads the seed Cucumber reports
- [ ] Owner review and merge

## Walkthrough

Follow-up to the independent review of the first session. The first session's note that swapping one pending scenario for another fails was not true within one outline; outline ids now carry a short hash of the expanded steps, data tables and doc strings. Baseline ids were regenerated, counts unchanged (47 `unit`, 13 `seed`); the seed ids come from a Cucumber dry run (no database) and are confirmed by the `db` job.

"Strict mode once the baseline is zero" stays documented only until the burn-down ends. The ratchet is still skipped when Cucumber itself fails, which already fails the job.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore/Tests (#799)**: review fixes on the pending-scenario ratchet. (estimate) | 0.5 |
