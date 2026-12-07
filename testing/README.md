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
npm run test:mutation                                              # full scope, 50 to 95 minutes
npm run test:mutation -- --mutate lib/songs/stanzas.ts --concurrency 2   # one file
```
`stryker.config.json` mutates the pure logic of `lib/` (chord utils, ChordPro parsing, `lib/songs/**`, `lib/i18n/**`, minus the files that only wrap I/O) and runs the `unit` tests only. The report is `reports/mutation/mutation.html` (and `mutation.json`); Stryker's sandbox is `.stryker-tmp/`, both ignored by git and lint. Nightly CI (`mutation.yml`, the full run) uploads the report as the `mutation-report` artifact and fails below `thresholds.break` (85; baseline 86.40% on Dec 7, 2026). Lowest files at the baseline: `browseCounts.ts` 60%, `artistIndex.ts` 62%, `songDraft.ts` 68%, `artistUtils.ts` 69%, `queries.ts` 72%, `i18n/persistence.ts` 73%. Open a surviving mutant in the HTML report: it shows the changed line and which tests ran; add the assertion that would have failed. To raise the break value see `docs/guides/development-workflow.md` §3.

Only the lines you changed:
```bash
npm run test:mutation:changed                          # against origin/develop
npm run test:mutation:changed -- --concurrency 2       # options of `stryker run` pass through
```
The same check runs on every PR into `develop` (`mutation-pr.yml`) and only warns: it lists the mutants of the added and changed lines that no test caught (report: `reports/mutation-pr/mutation.html`). The scope is `mutate` in `stryker.config.json`, as for the full run. Limits and measured times: `docs/guides/development-workflow.md` §3.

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

### @e2e scenario traceability (Chore 10.1.15, #798)
No Cucumber profile and no CI job runs the `@e2e` scenarios; the Playwright specs in `e2e/tests/` prove them. A
scenario and its spec are linked by one id:

- the scenario carries `@scenario:<id>` on the line above `Scenario:` (lowercase letters, digits, dots and dashes; it
  starts with the story number or a name, e.g. `@scenario:6.1.17-grouped-actions`). A scenario outline has one id for
  all its example rows;
- the Playwright test that proves it repeats that string in its `tag` option:
  `test('grouped actions…', { tag: '@scenario:6.1.17-grouped-actions' }, async ({ page }) => { … })`. A list of tags,
  a tag on a `test.describe` (inherited by its tests) and a static tag inside a `for` loop (all generated tests) work too;
- several tests may carry the same id when they prove the scenario together. One test may carry several ids;
- the call is `test(title, { tag }, body)`: the body is the 2nd or the 3rd argument. Repeating the details object
  (`test(title, { tag }, { tag }, body)`) makes the second one the body and the real body never runs.

An id has no `@` after its first character, so a link never changes which tests the `--grep @smoke` PR job, the
`@headed` filters or the nightly run select (`npx playwright test --list` prints the same tests with and without them).

`testing/contracts/vitest/layout/e2eTraceability.test.ts` (logic: `testing/support/e2eTraceability.ts`) fails when:
- an `@e2e` scenario has no id, more than one `@scenario` tag, or an id that is not valid, or two scenarios share an id;
- an `@e2e` scenario has no linked test and is not on the allowlist;
- a test links to an id that no `@e2e` scenario carries, or its `tag` is not a string literal;
- a `test(…)` or `test.describe(…)` call has more than `title, details, body` (4 arguments: the body never runs);
- an allowlisted scenario is linked now, or no longer exists (**stale entry**: delete it);
- the allowlist has more entries than the ceiling in the contract test, or an entry without a reason.

`testing/bdd/e2e-unlinked.json` is the allowlist, `{ "count", "scenarios": [sorted ids], "reasons": { id: text } }`;
it holds 32 scenarios today and can only shrink. The reason of an entry says what is missing (which spec exists, which
assertion is not there), so that the next PR writes that assertion and not a spec that exists. Never add an entry for
new work: write the Playwright test, or the scenario is not done. Link only a test that asserts the scenario's *Then*
steps; a test that proves part of them leaves the scenario on the list.

A link proves nothing, and the scenario stays on the allowlist, when the test:
- is quarantined with `test.fixme(true, '#<issue>: …')` (in the test, in a describe, in a `beforeEach`, or at the top
  of the file) or declared with `test.skip`/`test.fixme`: the link is recorded, and once the test is fixed the contract
  asks you to remove the entry;
- is `@headed` and not `@smoke` (in its title or tags, or those of a describe around it): the full-suite job runs only
  the two headless projects (`grepInvert: /@headed/`), so no CI job runs it. A `@headed` test that is also `@smoke`
  counts: the pull request job runs `--grep @smoke` in every project.

Growing the list: the contract test holds the length the list may not exceed (`CEILING`, 25 when the list was first
written, 32 after the review of #823: eight scenarios with a false or partial link moved to it, one left). Lowering the
list lowers the ceiling too. Growing it takes a visible edit of that constant, and the `pr-policy` job warns (never
fails) when the list has an entry that the base branch does not
(`scripts/cicd/lib/e2eAllowlistWarning.mjs`, like the pending baseline of #799).

The contract reads the source, it does not run it. Cases it cannot see, which are contrived and not guarded: a
project condition that excludes every project (`test.skip(({ isMobile }) => true)`), a test in a function that is
never called, under `if (false)` or in a loop over an empty list, `test.fail`, and `@headed` or `@smoke` in a title
that is held by a constant. The other way round, a `test.fixme(true, …)` under a condition in a file-level hook, or in
a helper that is never called, counts as a quarantine of the whole file. A tag on a `test.describe` counts
as one link for every id on it when a single test inside runs (the axe describe of `a11y/audit.spec.ts` gives 14
tests to two ids; 13 can disappear unnoticed, and the one quarantined under #811 is only a state the scenarios do not
list). Prefer a tag on the test that asserts the scenario.

The two acceptance scenarios are `testing/bdd/features/cicd/e2e-traceability.feature` (story 10.1.15,
`npm run test:bdd:ci-gate`).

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
- Mutation: `reports/mutation/`
- E2E reports: `reports/playwright/{html,artifacts}`
- Performance results: `reports/performance/`