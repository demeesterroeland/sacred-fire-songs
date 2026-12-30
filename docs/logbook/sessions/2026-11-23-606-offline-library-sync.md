# Epic 4.3, #606: second sync of develop into feat/offline-library

## Tasks

- [x] Merge commit of `origin/develop` into `feat/offline-library` on branch `chore/606-sync-develop`; conflicts in `cucumber.json`, `package.json`, `package-lock.json` resolved (`fake-indexeddb` kept)
- [x] Ambiguous "I sign out" step between the offline `@wip` stand-ins and `ux-v2-guest-draft.steps.ts` fixed (`DEFINED_ELSEWHERE`)
- [x] `PALETTE_BASELINE` verified at the real count (496), not raised
- [x] tsc, lint, Vitest, `test:bdd:unit`, `test:bdd:offline-library`, `test:bdd:offline` run
- [x] Owner: review the PR (base `feat/offline-library`) and merge it with a merge commit (PR #640)

## Walkthrough

Moved here from the logbook masters on Dec 30, 2026, because `develop` generates those now. The first sync (PR #615) brought `feat/offline-library` up to `develop` `a6e11ab7`; `develop` had moved on by 22 commits, so the branch was brought up to date again with a merge commit. Conflicts: `cucumber.json` (both feature files kept in the `unit` and `seed` profiles), `package.json` (`fake-indexeddb` kept, `jsdom` and `supabase` from `develop`), `package-lock.json` (from `develop`, `fake-indexeddb` added again with npm). The BDD run found one collision that was not a text conflict: the `@wip` stand-in step "I sign out" and the real step of #607 made two scenarios ambiguous; the stand-in generator now skips step texts that `develop` defines. Validation: tsc clean, lint 126 warnings, Vitest 2,702 passed, BDD unit 560 passed and 82 pending, offline-library 35 pending by design, offline 14/14.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-11-23 | **Chore/Offline (#606, Epic 4.3 step 0)**: second merge of `develop` into `feat/offline-library` (three conflicts, one ambiguous BDD step found and fixed, palette baseline checked, full local test run, cross-review). (estimate) | 0.75 |
