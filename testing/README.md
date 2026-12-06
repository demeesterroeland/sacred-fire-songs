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

## Assertions that must be able to fail (#697)

`testing/contracts/vitest/assertions/vacuousAssertions.test.ts` runs with `npm test` and rejects:

- **Data-dependent skips** in `e2e/` (`test.skip`, `test.fixme`, `testInfo.skip`, `test.describe.skip` / `.fixme`): assert the seed row with a message (`expect(id, 'seed has no …').not.toBe('')`). A skip whose condition uses only the browser project (`testInfo.project`, `isMobile`, `browserName`) is fine; `isMobile || !songId` is not. An environment precondition (mail catcher, preview URL) must be listed in `ENVIRONMENT_SKIPS`. A known app bug is quarantined with `test.fixme(true, '#<issue>: <what fails>')`: unconditional and tied to an open issue; remove it when the issue is fixed.
- **`toBeTruthy()` / `toBeDefined()` / `not.toBeUndefined()`**: assert the value, type or shape (`toBe`, `toMatch(/\S/)` for translated text, `toBeInstanceOf`, `toHaveProperty`; `not.toBeNull()` only for a `queryBy*` result). Only a Testing Library `expect(getBy…/findBy…)` outside `e2e/` is exempt, because the query itself throws; a Playwright locator never throws.
- **Tautologies**: `expect(x).toBe(x)`, `expect(true).toBe(true)`.

Not detected automatically, so check in review: a loop of assertions over a list whose length was never asserted.

## Test Results

- Generated reports: `reports/`
- Unit tests: `reports/vitest/`
- Cucumber results: `reports/cucumber/`
- Coverage: `reports/coverage/`
- E2E reports: `reports/playwright/{html,artifacts}`
- Performance results: `reports/performance/`