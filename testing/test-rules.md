# Test rules

The detail behind [TESTING.md](../TESTING.md): what a test must do to count.

- [Assertions that must be able to fail](#assertions-that-must-be-able-to-fail)
- [Strict Cucumber profiles and the pending-scenario ratchet](#strict-cucumber-profiles-and-the-pending-scenario-ratchet)
- [@e2e scenario traceability](#e2e-scenario-traceability)
- [Smoke tests and a deployed site](#smoke-tests-and-a-deployed-site)
- [Database connections](#database-connections)
- [Property tests](#property-tests)
- [Mutation tests](#mutation-tests)
- [Coverage](#coverage)

## Assertions that must be able to fail

`testing/contracts/vitest/assertions/vacuousAssertions.test.ts` runs with `npm test` and rejects (#697):

- **Skips that depend on data** in `testing/e2e/` (`test.skip`, `test.fixme`, `testInfo.skip`, `test.describe.skip`,
  `test.describe.fixme`). Assert the seed row with a message instead:
  `expect(id, 'seed has no …').not.toBe('')`.
  - Allowed: a condition that uses only the browser project (`testInfo.project`, `isMobile`, `browserName`).
    `isMobile || !songId` is not allowed.
  - Allowed: an environment precondition (mail catcher, preview URL) listed in `ENVIRONMENT_SKIPS`.
  - A known app bug is quarantined with `test.fixme(true, '#<issue>: <what fails>')`: no condition, tied to an open
    issue. Remove it when the issue is fixed.
- **`toBeTruthy()`, `toBeDefined()`, `not.toBeUndefined()`.** Assert the value, type or shape (`toBe`, `toMatch` for
  translated text, `toBeInstanceOf`, `toHaveProperty`; `not.toBeNull()` only for a `queryBy*` result). Only a Testing
  Library `expect(getBy…)` or `expect(findBy…)` outside `testing/e2e/` is exempt, because the query itself throws. A Playwright
  locator never throws.
- **Tautologies:** `expect(x).toBe(x)`, `expect(true).toBe(true)`.

Check in review, no tool sees it: a loop of assertions over a list whose length was never asserted.

## Strict Cucumber profiles and the pending-scenario ratchet

The `default`, `unit`, `seed`, `i18n`, `offline` and `ci-gate` profiles are strict: a pending or undefined step fails
the run. Write the steps with the scenario. The `ci` profile is not strict.

The `offline-library` profile is strict too and CI does not run it: it lists the epic (#357) and fails while a scenario
is still planned (`@wip @planned-unit`). No CI profile selects those tags. The story that builds a scenario gives it `@unit`.

A shrink-only ratchet also runs after `unit` (job `bdd`) and `seed` (job `db`). It compares the JSON report in
`reports/cucumber/` with `testing/bdd/pending-baseline.json`:

```bash
npm run test:bdd:unit && node scripts/cicd/lib/bddPendingRatchet.mjs unit
npm run test:bdd:seed && node scripts/cicd/lib/bddPendingRatchet.mjs seed
```

Never add an entry or raise a count. A PR can still edit the file, so `pr-policy` warns (never fails) when a count is
higher than on the base branch (`scripts/cicd/lib/pendingBaselineWarning.mjs`). Acceptance:
`testing/bdd/features/cicd/pending-ratchet.feature`.

## @e2e scenario traceability

No Cucumber profile selects `@e2e`: the Playwright specs prove these scenarios. A scenario that also carries `@unit` or
`@seed` runs there too, and still needs its link. One id links scenario and test (#798):

- The scenario carries `@scenario:<id>` on the line above `Scenario:`. The id has lowercase letters, digits, dots and
  dashes, and starts with the story number or a name (`@scenario:6.1.17-grouped-actions`). A scenario outline has one
  id for all example rows.
- The test that proves it repeats that string in its `tag` option:

  ```ts
  test('grouped actions', { tag: '@scenario:6.1.17-grouped-actions' }, async ({ page }) => { … });
  ```

  A list of tags, a tag on a `test.describe` (its tests inherit it) and a fixed tag inside a `for` loop work too.
- Several tests may carry one id when they prove the scenario together. One test may carry several ids.
- The call is `test(title, { tag }, body)`. With a second details object, the real body never runs.

An id has no `@` after its first character, so a link never changes which tests `--grep @smoke`, the `@headed` filters
or the nightly run select.

**Link only a test that asserts the scenario's *Then* steps.** A test that proves part of them is not a link: the
scenario stays on the allowlist. Prefer a tag on the test over a tag on a `test.describe`.

`testing/contracts/vitest/layout/e2eTraceability.test.ts` (logic: `testing/support/e2eTraceability.ts`) fails when:

- an `@e2e` scenario has no id, two `@scenario` tags, an invalid id, or shares its id;
- an `@e2e` scenario has no linked test and is not on the allowlist;
- a test links to an id that no `@e2e` scenario carries, or its `tag` is not a string literal;
- a `test(…)` or `test.describe(…)` call has more than title, details and body;
- an allowlisted scenario is linked now or no longer exists (stale entry: delete it);
- the allowlist and the `CEILING` in the contract test differ in length, or an entry has no reason.

A link does not count when the test:

- is quarantined with `test.fixme(true, '#<issue>: …')` (in the test, a describe, a `beforeEach` or the top of the
  file), or declared with `test.skip` or `test.fixme`;
- is `@headed` and not `@smoke` (its own title or tags, or those of a describe around it), because no CI job runs it.

### The allowlist

`testing/bdd/e2e-unlinked.json` holds `{ "count", "scenarios": [sorted ids], "reasons": { id: text } }`. It only
shrinks. The reason says what is missing (which spec exists, which assertion is not there). Never add an entry for new
work: write the Playwright test, or the scenario is not done.

When you remove an entry, lower `CEILING` too. Growing the list takes a visible edit of that constant, and `pr-policy`
warns (never fails) about an entry that the base branch does not have (`scripts/cicd/lib/e2eAllowlistWarning.mjs`).

### What the contract cannot see

It reads the source and does not run it. These cases pass unnoticed:

- a condition that excludes every project, such as `test.skip(({ isMobile }) => true)`;
- a test in a function that is never called, under `if (false)` or in a loop over an empty list;
- `test.fail`, and `@headed` or `@smoke` in a title held by a constant;
- tests that disappear from a tagged `test.describe` while one test in it still runs.

The other way round, a conditional `test.fixme(true, …)` in a file-level hook or in an unused helper counts as a
quarantine of the whole file.

Acceptance: `testing/bdd/features/cicd/e2e-traceability.feature`.

## Smoke tests and a deployed site

A desktop `@smoke` test also runs against a deployed site, which has other data and gives the runner no database (#898):

- No database code: not in the test, not in a hook or fixture that runs for it. A phone-only test may use it when it
  skips on desktop before it connects.
- Assume nothing about the seed: no fixed id, title or count. The account may already have rows of its own.
- Give what you create a unique name, and remove only that, through the website. Do it in `test.afterEach` too, so
  that a failed or timed-out test cleans up.
- Stay shallow, but assert something that can fail. The check against the stored rows is a second test without `@smoke`,
  and that one carries the `@scenario` link.
- Stay away from rows that a parallel test moves or counts (`testing/e2e/fixtures/parkedTakes.ts`).

[TESTING.md](../TESTING.md#smoke-tests-work-without-a-database) says how the pull request checks this.

## Database connections

Scripts and tests only open a database on this machine (#907). Take the client or pool from
`scripts/db/lib/localDatabase.mjs`; it refuses another host before it connects:

```ts
const client = localClient({ connectionString: DATABASE_URL }); // localPool(…) for a pool
await client.connect();
```

- Make the client where you connect, not when the file is loaded: smoke tests load every spec without a database.
- A Playwright spec can use `withDb` of `testing/e2e/fixtures/database.ts` instead.
- A test in `testing/unit/tests/` imports `localClient` from `testing/support/localDatabase.ts`.
- `import type pg from 'pg'` is fine. Loading the driver itself is not: no `import pg from 'pg'`, `require('pg')` or
  `import('pg')`.

`testing/contracts/vitest/layout/databaseConnections.test.ts` (logic: `testing/support/pgDriver.ts`) names every file in
`scripts/` or `testing/` that loads the driver. It reads JavaScript and TypeScript; it does not see a shell script that
runs `psql`.

## Property tests

`*.property.test.ts` files check generated input with fast-check. Their generators are in
`testing/support/chordArbitraries.ts`, with a fixed seed and run count, so CI is deterministic. To search further:

```bash
FC_SEED=12345 npx vitest run property                      # other cases
FC_NUM_RUNS=20000 npx vitest run property --testTimeout=0  # more cases, no time limit per test
```

Both values are integers (`FC_NUM_RUNS` at least 1). A failure prints the seed and the shrunk counterexample: rerun
with that `FC_SEED` and the same `FC_NUM_RUNS`.

## Mutation tests

Stryker changes the code in small steps and expects a unit test to fail. It covers the pure logic that
`stryker.config.json` lists under `mutate`, and runs the unit tests only.

```bash
npm run test:mutation:changed                                            # your changed lines, against origin/develop
npm run test:mutation -- --mutate lib/songs/stanzas.ts --concurrency 2   # one file
npm run test:mutation                                                    # everything: takes an hour or more
```

Open a surviving mutant in the HTML report (`reports/mutation/mutation.html`, or
`reports/mutation-pr/mutation.html` for changed lines): it shows the changed line and the tests that ran. Add the
assertion that would have failed. The nightly run fails below `thresholds.break`; the PR check only warns.

Limits, timing and how to raise the threshold:
[development workflow, section 3](../docs/guides/development-workflow.md).

## Coverage

`npm run test:coverage` fails below the thresholds in `vitest.config.ts`. Only a full run counts. Thresholds only go
up: see [development workflow, section 3](../docs/guides/development-workflow.md).
