# Chore 12.1.4, #935: run Vitest unit and contracts in parallel

## Tasks

- [x] Benchmark both Vitest projects, with and without coverage, and read the recent CI timings
- [x] Failing contract tests first, then `contracts` job, rulesets and `unit` job change
- [x] AGENTS.md, TESTING.md, design document and guides updated
- [ ] CI green, owner review and merge
- [ ] Owner: add the `contracts` check to the live `develop` and `main` rulesets after the merge

## Walkthrough

The `unit` job ran both Vitest projects under V8 coverage. They were not run one after the other: Vitest runs the files of both projects in one worker pool. The contract tests still took worker time from the unit tests, and they cover no line of `lib/**` or `app/actions/**` (0 of 6217 statements). So they moved to a `contracts` job of their own without coverage, and the `unit` job sets `VITEST_SKIP_CONTRACTS=1`, which makes `vitest.config.ts` leave out that one project. The coverage summary is identical with and without it. The thresholds, `coverage.include` and `coverage.test.ts` are unchanged. `npm test` and `npm run test:coverage` still run both projects locally.

The variable names the project to leave out, not the one to run, so a project added later still runs in the `unit` job. A project filter on the command line would have needed a change to the command that `coverage.test.ts` pins.

Measured on 4 cores, the Vitest run of the `unit` job went from about 121 s to 99 s. Tried and not adopted:

- `pool: 'threads'` and `maxWorkers: 4`: 3 to 5 s more, inside the noise; `maxWorkers: 4` also hit one test timeout on a busy machine.
- `pool: 'vmThreads'` and `isolate: false`: much faster, but 14 test files fail.
- Sharding the unit tests over two runners: needs a third job to merge the coverage before the thresholds can be checked, with its own `npm ci`, which eats the gain.

Most of the remaining time is the jsdom environment and module imports per test file, not coverage (about 20 s).

Every job in `ci.yml` is a required check (`rulesets.test.ts`), so `contracts` is in both ruleset files. The files do not change the live rulesets. Until the owner applies them, a red `contracts` check does not block a merge, and that includes the guard of the coverage floors. Open PRs must take in `develop` before the live ruleset requires the check, or it stays pending for them.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-10 | **Chore/CI (12.1.4, #935)**: benchmarks, contract tests, `contracts` job, docs. (estimate) | 1.0 |
