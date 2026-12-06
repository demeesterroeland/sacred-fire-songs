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

### BDD (Cucumber, non-browser)
Feature files live in `testing/bdd/features/*.feature`, steps in `testing/bdd/steps/`,
shared fakes in `testing/support/`.
```bash
npm run test:bdd          # @unit and @seed scenarios of every feature
npm run test:bdd:unit     # @unit only
npm run test:bdd:seed     # @seed only (needs the seeded local database)
npm run test:bdd:i18n     # @unit scenarios of testing/bdd/features/i18n.feature
```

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