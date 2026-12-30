# Epic 4.3, #357: third sync of develop into feat/offline-library

## Tasks

- [x] Merge commit of `origin/develop` (v1.12.0) into `feat/offline-library`; eight conflicts resolved
- [x] Offline-library feature, steps and unit tests moved to the current test layout, all scenarios kept
- [x] Service worker harness accepts the server answers of #950
- [x] Lint, typecheck, Vitest, BDD and script contracts run
- [x] Stories #359, #361 and #363 compared with the code
- [ ] Owner: review the PR (base `feat/offline-library`) and merge it with a merge commit, not a squash

## Walkthrough

`develop` won every conflict; the branch adds `fake-indexeddb`, the `offline-library` Cucumber profile and script, the harness functions and the scenarios. App code is identical to `develop`. The logbook masters are generated now, so the #606 entries of this branch moved to their own session file.

`develop` no longer accepts pending `@unit` scenarios (strict profile, empty baseline) or `@e2e` scenarios without a Playwright test, and both allowlists may only shrink. The unbuilt scenarios are therefore tagged `@wip @planned-unit` or `@wip @planned-e2e`; a story replaces those by `@unit` or `@e2e` when it builds the scenario. No gate or baseline was changed. `npm run test:bdd:offline-library` lists the 35 planned examples as pending and exits with an error until they are built; CI does not run it.

Since #950 the service worker also answers page navigations online (it passes the server's answer on). One harness self-test expected the old behaviour and was adapted.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-30 | **Chore/Offline (#357, Epic 4.3 step 0)**: third merge of `develop` into `feat/offline-library`, move to the current test layout, story check. (estimate) | 1.0 |
