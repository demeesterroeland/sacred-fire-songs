# Chore 10.1.15, #798: link every @e2e scenario to the Playwright test that proves it (part 1)

## Tasks

- [x] Red → green: a scenario id (`@scenario:<id>`) is lowercase letters, digits, dots and dashes, so it never matches the `@smoke` and `@headed` filters
- [x] Red → green: the contract reads all features and all specs (outlines, Feature/Rule tags, loops, `describe` tags) and fails on an unlinked scenario, a dangling link, a duplicate id and a stale allowlist entry
- [x] Red → green: a test quarantined with `test.fixme` or declared with `test.skip`/`test.fixme` proves nothing
- [x] Every `@e2e` scenario (180) carries an id; shrink-only allowlist `testing/bdd/e2e-unlinked.json`
- [x] Link the existing specs: 153 scenarios linked, 27 stay on the allowlist
- [x] Review fixes, red → green: the contract rejects a `test(...)` call with its body after the third argument; two false performance links moved to the allowlist
- [x] Red → green: both acceptance scenarios run in the strict `ci-gate` profile (`@story-10.1.15`)
- [x] Testing guide, e2e README, design §6.6 and changelog fragment
- [ ] CI green, owner review and merge
- [ ] Burn down the 27 scenarios on the allowlist: write the missing specs, one red → green per scenario (later PRs)

## Walkthrough

First PR of #798 ("Part of", not "Closes"). The link is a `tag` option on the Playwright test that repeats the scenario's `@scenario:<id>`; `playwright test --list` prints the same 822 tests and the same 76 `@smoke` tests before and after, so no job selects a different set. The ids were generated from the story tag and the scenario name; the specs were linked one by one after reading the scenario's *Then* steps and the test's assertions.

`testing/support/e2eTraceability.ts` parses the features with `@cucumber/gherkin` and the specs with the TypeScript AST (both new dev dependencies); the contract test (`testing/contracts/vitest/layout/e2eTraceability.test.ts`) pins the rules on throwaway repositories and runs the real repository against the allowlist.

Decisions:
- A test counts as proof only when it asserts all the *Then* steps. Scenarios where the spec covers part of them, or where the scenario and the app disagree, stay on the allowlist (listed in the PR description).
- A quarantined test (#811, #812, #813) is linked but proves nothing: its scenario stays on the allowlist, and the contract asks to remove the entry once the test runs again.
- The issue counted 198 `@e2e` scenarios; the features hold 180 today.

Review fixes: `song/meta.spec.ts` passed its `tag` option twice, so Playwright would have called the second options object as the body and never reached the `test.fixme` of #812; the contract now rejects such a call. The search and filter tests of `performance.spec.ts` measure the earlier page load and assert neither the results nor the toggle, so their two scenarios are on the allowlist.

Limits: a PR can still grow the allowlist by editing the JSON file (same limit as the pending baseline of #799); a warning in `pr-policy` is a possible follow-up. Writing the 27 missing specs is out of scope here.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore/Tests (#798)**: scenario ids, traceability contract, linking 153 scenarios to their specs, ci-gate scenarios, docs. (estimate) | 4.0 |
