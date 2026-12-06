# Testing Overview

## Directory Structure

```
testing/
├── unit/           # Unit tests (Vitest)
│   ├── doc/        # Documentation
│   ├── tests/      # Test files
│   ├── data/       # Fixtures & mocks
│   └── other/      # Config & utilities
└── performance/    # Load tests (k6)
    ├── doc/        # Documentation
    ├── tests/      # Test scripts
    ├── data/       # Test scenarios
    └── other/      # Config & utilities
```
(E2E Playwright specs and docs live in `e2e/` with root `playwright.config.ts`.)

## Quick Start

### Unit Tests
```bash
npm test
```

#### Property tests (fast-check)
`*.property.test.ts` files check generated input; their generators are in `testing/support/chordArbitraries.ts`.
The seed (695) and the run count (200) are fixed, so CI is deterministic. To search further without editing code:
```bash
FC_SEED=12345 npx vitest run property                      # another set of cases
FC_NUM_RUNS=20000 npx vitest run property --testTimeout=0  # more cases (no per-test time limit)
```
Both must be integers (`FC_NUM_RUNS` at least 1). A failure prints the seed and the shrunk counterexample; rerun with
that `FC_SEED` (and the same `FC_NUM_RUNS`) to get it again.

#### Mutation tests (Stryker)
```bash
npm run test:mutation                                              # full scope, about 95 minutes
npm run test:mutation -- --mutate lib/songs/stanzas.ts --concurrency 2   # one file
```
`stryker.config.json` mutates the pure logic of `lib/` (chord utils, ChordPro parsing, `lib/songs/**`, `lib/i18n/**`, minus the files that only wrap I/O) and runs the `unit` tests only. The report is `reports/mutation/mutation.html` (and `mutation.json`); Stryker's sandbox is `.stryker-tmp/`, both ignored by git and lint. Nightly CI (`mutation.yml`, not a PR check) uploads the report as the `mutation-report` artifact and fails below `thresholds.break` (80; baseline 81.21% on Dec 6, 2026). Lowest files at the baseline: `filterConfig.ts` 45%, `artistIndex.ts` 62%, `browseCounts.ts` 60%, `artistUtils.ts` 66%, `songDraft.ts` 68%, `chordUtils.ts` 77%. Open a surviving mutant in the HTML report: it shows the changed line and which tests ran; add the assertion that would have failed. To raise the break value see `docs/guides/development-workflow.md` §3.

### BDD (Cucumber, non-browser)
Feature files live in `testing/bdd/features/*.feature`, steps in `testing/bdd/steps/`,
shared fakes in `testing/support/`.
```bash
npm run test:bdd          # @unit and @seed scenarios of every feature
npm run test:bdd:unit     # @unit only
npm run test:bdd:seed     # @seed only (needs the seeded local database)
npm run test:bdd:i18n     # @unit scenarios of testing/bdd/features/i18n.feature
```

### Pending-scenario ratchet (Chore 10.1.16, #799)
The `unit` and `seed` profiles run with `"strict": false`, so a pending or undefined step does not fail
Cucumber. Their number may only go down: `testing/bdd/pending-baseline.json` lists, per profile, the count
and every pending scenario as `feature path :: scenario name`, without line numbers. Each pending example of a
scenario outline has its own entry, `… :: scenario name [hash]`, where the hash covers the expanded step texts,
data tables and doc strings: editing those values (or a Background step of that feature) means renaming the entry.
CI compares it with the JSON report (`reports/cucumber/<profile>.json`) in the `bdd` job (`unit`) and the
`db` job (`seed`).

```bash
npm run test:bdd:unit && node scripts/cicd/lib/bddPendingRatchet.mjs unit
npm run test:bdd:seed && node scripts/cicd/lib/bddPendingRatchet.mjs seed   # needs the seeded local database
```

The check fails when:
- **a pending or undefined scenario is not in the baseline** (also when the count stays equal because another
  one was implemented, also within one outline): implement it. For a renamed or moved scenario, rename its
  baseline entry; the check prints the replacement when the change looks like a rename.
- **a baseline scenario is no longer pending** (implemented, retagged or deleted): replace the profile's entry
  with the one the check prints, in the same PR.

Never add entries or raise a count for new work. A PR can still edit the file, so the `pr-policy` job warns
(annotation and step summary, never fails) when a count is higher than on the base branch
(`scripts/cicd/lib/pendingBaselineWarning.mjs`). The acceptance scenario is
`testing/bdd/features/cicd/pending-ratchet.feature` (`npm run test:bdd:ci-gate`). When every count is 0, set `"strict": true` in
`cucumber.json` and drop the ratchet. `ci-gate` is strict already and needs no baseline; `ci`, `i18n` and
`offline` are not run by CI as separate profiles.

### E2E Tests
```bash
npm run test:e2e          # All E2E tests
npm run test:e2e:smoke    # Smoke tests only
npm run test:e2e:ui       # Interactive UI mode
```

### Pipeline Contract Tests (Epic 5.1, Gitflow CI/CD)
```bash
npx vitest run testing/unit/tests/ci   # workflow contract helper + current invariants
npm run test:bdd:ci                    # @ci-contract scenarios of testing/bdd/features/gitflow-cicd.feature (red until each story lands)
npm run test:scripts                   # bats tests for scripts/ (testing/scripts/*.bats)
npm run typecheck                      # tsc --noEmit
npm run lint                           # eslint . --max-warnings 181 (ratchet: never raise the cap)
npm run test:bdd:ci-gate               # strict contract scenarios of implemented stories (CI job `pipeline`)
```

### Performance Tests
```bash
npm run test:perf          # Run all performance tests
npm run test:perf:load     # Load test against URL
```

## Test Results

- Generated reports: `reports/`
- Unit tests: `reports/vitest/`
- Cucumber results: `reports/cucumber/`
- Coverage: `reports/coverage/`
- Mutation: `reports/mutation/`
- E2E reports: `reports/playwright/{html,artifacts}`
- Performance results: `reports/performance/`