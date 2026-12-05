# Chore 10.1.1, #721: remove stale test config, stray files and duplicate npm test scripts

## Tasks

- [x] Red contract test (`testing/unit/tests/testLayoutConfigAndScripts.test.ts`) asserting single root `playwright.config.ts`, removal of `testing/e2e/` and `pr_issue-237.txt`, moved docs in `e2e/docs/`, and distinct resolving npm test scripts
- [x] Pure `git mv` of `testing/e2e/doc/*.md` to `e2e/docs/` without content changes
- [x] Delete `testing/e2e/other/playwright.config.ts` and `pr_issue-237.txt`, drop duplicate scripts (`test:unit`, `test:e2e:smart`, `test:e2e:laptop`) from `package.json`, and update live references in `testing/README.md`, `docs/testing/offline.feature`, `docs/testing/i18n.feature`, and `.gitignore`
- [ ] CI green, cross-review, and owner merge

## Walkthrough

- **E2E consolidation:** Removed the stale duplicate `testing/e2e/other/playwright.config.ts` and moved `testing/e2e/doc/e2e-overview.md` and `testing/e2e/doc/test-matrix.md` to `e2e/docs/` in a pure `git mv` commit so `testing/e2e/` is gone while preserving content for Chore 10.1.12 (#732). Removed the stray root `pr_issue-237.txt`.
- **Distinct npm scripts:** Dropped `test:e2e:smart`, `test:e2e:laptop`, and `test:unit` from `package.json` after confirming no workflows or live guides depend on `test:unit`, and updated the remaining live references in `testing/README.md`, `docs/testing/offline.feature`, `docs/testing/i18n.feature`, and `.gitignore` to `npm test` and `playwright-report/`.
- **Out of scope:** Left `test:perf:load` (`testing/performance/tests/scripts/load-test.js`) documented as an explicit `#296` exclusion in `testing/unit/tests/testLayoutConfigAndScripts.test.ts` so all other script paths are guarded without failing on `#296`.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-05 | **Chore/Testing (Chore 10.1.1, #721)**: layout & script contract test, pure `git mv` of E2E docs, stale config/file/script cleanup, verification and PR. (estimate) | 0.75 |
