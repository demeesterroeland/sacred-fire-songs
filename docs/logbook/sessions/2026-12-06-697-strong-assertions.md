# Chore 9.1.15, #697: replace weak and vacuous assertions

## Tasks

- [x] Contract test + AST detector for data-dependent skips, `toBeTruthy` / `toBeDefined` and tautologies (red → green)
- [x] Reader toolbar, reader tools, mini-player, meta, sticky-title and library-count specs fail on a seed gap instead of skipping
- [x] About 90 weak assertions replaced by value, type or shape assertions
- [x] Reader toolbar loops assert their length first
- [x] Review fixes (Opus review): the guard also flags `not.toBeUndefined()`, Playwright locators in `e2e/`, project conditions mixed with data (`isMobile || !songId`), `testInfo.skip` and `test.describe.skip` / `.fixme` (four red → green pairs)
- [x] App-bug quarantine `test.fixme(true, '#<issue>: …')` accepted, so the #797 quarantines pass the guard (red → green)
- [ ] Triage the source-text (`readFileSync`) tests (listed in the PR, coordinate with #356)
- [ ] CI green, owner review and merge

## Walkthrough

`toBeTruthy()` / `toBeDefined()` stay allowed only around `getBy*` / `findBy*`: those queries already throw, and no better value is known. No production code changed and no stronger assertion exposed a bug. One real vacuum was closed on the way: SQL parity contracts used `toBeDefined()` before comparing two extracts, which also accepted `null`.

Skips left on purpose: browser-project scoping and environment preconditions (mail catcher, secret key, preview URL), each listed in the contract test.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore / Testing (#697)**: detector, contract test, assertion clean-up, E2E verification. (estimate) | 1.5 |
| 2026-12-06 | **Chore / Testing (#697)**: review fixes to the guard (four red → green pairs), docs. (estimate) | 0.5 |
