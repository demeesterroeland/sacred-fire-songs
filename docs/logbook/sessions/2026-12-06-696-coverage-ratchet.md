# Chore 9.1.14, #696: unit-test coverage report and ratchet

## Tasks

- [x] Contract tests first (config and ratchet floors, CI unit job, job summary)
- [x] `@vitest/coverage-v8` pinned to the vitest version, coverage block with thresholds, `npm run test:coverage`
- [x] `unit` job: run with coverage, upload `reports/coverage/` (14 days), table in the job summary
- [x] Design doc §6.6, development workflow §3, README
- [ ] CI green, owner review and merge

## Walkthrough

Coverage is measured for `lib/**` and `app/actions/**` with the v8 provider, including files that no test imports. Baseline on Node 22 with `CI=true`: lines 80.26%, statements 78.2%, functions 82.26%, branches 75.92%; `lib/` lines 83.17%, `app/actions/` lines 54.2%. Thresholds are those numbers rounded down. After rebasing onto the newer `develop` (#790, #800) the numbers were lines 81.00%, statements 78.95%, functions 82.57%, branches 76.73%, `lib/` lines 83.84%: the branch threshold went up to 76; lines stays at 80 because 81.003% would fail on the next uncovered line (owner to confirm).

Found on the way: ESLint linted the generated `reports/coverage/*.js` after a local run and counted them against the warning cap; `reports/**` is now ignored.

Decisions: a separate `lib/**` line threshold (the acceptance criterion names `lib/`, and a global figure alone could hide a drop there behind a gain in `app/actions/`); `npm test` stays without coverage for fast local runs and CI runs `test:coverage` instead, so the suite still runs only once; the contract test keeps the floors, so lowering a threshold needs a visible test edit; the summary step is a small `jq` script that the contract test executes against a fixture. No migration, no mutation testing (#694).

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore/CI (Story 9.1.14, #696)**: coverage provider, ratchet thresholds, CI upload and summary, contract tests, docs. (estimate) | 1.0 |
