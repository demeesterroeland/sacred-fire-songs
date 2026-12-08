# Chore 10.1.8, #728: E2E domain layout

## Tasks

- [x] Added the E2E layout contract and red committed it
- [x] Moved Playwright specs into product-domain folders
- [x] Renamed round and repro specs after behavior and folded review coverage into domain specs
- [x] Fixed nested spec imports and the action-bar contract path
- [x] Verified structural Playwright discovery and the affected contract suites
- [ ] Owner review and merge

## Walkthrough

Grouped Playwright specs under product-domain folders and replaced release, review-round, and repro filenames with behavior names. Folded the review-3 library checks into the library tabs spec and the preview playback repro checks into the recording spec. Kept all baseline test titles; no exact duplicate test title was removed. Updated imports for the one-directory nesting and kept Playwright discovery on the 816-test baseline.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-05 | **Chore/E2E domain layout (#728)**: layout contract, spec moves, folding, path fixes, and verification | 2.5 |
