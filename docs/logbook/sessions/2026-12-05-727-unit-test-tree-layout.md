# Chore 10.1.7, #727: source-mirrored unit test layout

## Tasks

- [x] Added the unit-test layout contract and confirmed its red state
- [x] Moved unit tests into source-mirrored folders and centralized fixtures
- [x] Updated import, fixture, contract-exception, and script-comment paths
- [ ] CI green, owner review and merge

## Walkthrough

Grouped the unit tests beneath `testing/unit/tests/{app,components,hooks,lib,context}/` and merged the former `song/` and `songs/` roots into source-mirror folders. Moved loose ChordPro and text fixtures to `testing/fixtures/chordpro/` and `testing/fixtures/text/`, and the translation-language SQL snapshot to `testing/fixtures/sql/`. Kept test logic unchanged and updated only paths and contract exceptions required by the moves.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-05 | **Chore/Unit Test Layout (#727)**: layout contract, source-mirror moves, fixture centralization, path fixes, and verification | 3.0 |
