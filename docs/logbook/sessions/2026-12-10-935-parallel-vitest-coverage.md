# Chore 12.1.4, #935: run Vitest unit and contracts in parallel

## Tasks

- [x] Benchmark both Vitest projects, with and without coverage, and read the recent CI timings
- [x] Failing contract tests first, then the CI change: contract tests out of the `unit` coverage run
- [x] AGENTS.md, TESTING.md, design document and guides updated
- [x] Rework after review: contract tests run in the `pipeline` job, no new required check; `develop` (#934) taken in with a merge
- [ ] CI green, owner review and merge

## Walkthrough

The `unit` job ran both Vitest projects under V8 coverage. They were not run one after the other: Vitest runs the files of both projects in one worker pool. The contract tests still took worker time from the unit tests, and they cover no line of `lib/**` or `app/actions/**` (0 of 6217 statements). So they moved out of the coverage run, and the `unit` job sets `VITEST_SKIP_CONTRACTS=1`, which makes `vitest.config.ts` leave out that one project. The coverage summary is identical with and without it. The thresholds, `coverage.include` and `coverage.test.ts` are unchanged. `npm test` and `npm run test:coverage` still run both projects locally.

The variable names the project to leave out, not the one to run, so a project added later still runs in the `unit` job. A project filter on the command line would have needed a change to the command that `coverage.test.ts` pins.

Measured on 4 cores, the Vitest run of the `unit` job went from about 121 s to 99 s. Tried and not adopted:

- `pool: 'threads'` and `maxWorkers: 4`: 3 to 5 s more, inside the noise; `maxWorkers: 4` also hit one test timeout on a busy machine.
- `pool: 'vmThreads'` and `isolate: false`: much faster, but 14 test files fail.
- Sharding the unit tests over two runners: needs a third job to merge the coverage before the thresholds can be checked, with its own `npm ci`, which eats the gain.

Most of the remaining time is the jsdom environment and module imports per test file, not coverage (about 20 s).

### Rework after review

The first version added a `contracts` job and named it in both ruleset files. The owner decided against a new required check: the files do not change the live branch rulesets, so a red `contracts` job would not have blocked a merge until someone applied them, and open pull requests would have had to take in `develop` first. The contract tests now run as a step of the `pipeline` job, which is already required and runs in full on docs-only and draft pull requests (#934). The report keeps its artifact name `vitest-contracts-reports`. The rulesets are those of `develop` again, so there is nothing to apply by hand.

Also from the review: `vitest.config.ts` prints a warning when `VITEST_SKIP_CONTRACTS=1`, the contract test checks that neither the workflow nor the `pipeline` job sets the variable, and the config comment says that the contract tests must not count as coverage.

Checked locally after the merge: contract tests 1104 passed in 6 s; coverage totals identical with and without them (statements 84.47 %, branches 81.22 %, functions 87.76 %, lines 86.69 %), on 8 cores 73 s with both projects and 62 s without the contract tests.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-10 | **Chore/CI (12.1.4, #935)**: benchmarks, contract tests, CI jobs, docs. (estimate) | 1.0 |
| 2026-12-10 | **Chore/CI (12.1.4, #935)**: rework after review, merge of `develop`, verification. (estimate) | 0.5 |
