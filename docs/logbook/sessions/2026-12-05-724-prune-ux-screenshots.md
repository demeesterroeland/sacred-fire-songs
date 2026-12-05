# Chore 10.1.4, #724: prune UX research screenshots and guard against large binaries

## Tasks

- [x] Red: add failing contract test `testing/unit/tests/largeBinariesContract.test.ts` enforcing the 500 KiB non-LFS binary limit, 25 MiB screenshot budget, and markdown link resolution
- [x] Record owner decision (prune to referenced screenshots rather than Git LFS) in ADR `docs/design/adr/0008-ux-research-screenshots-pruned.md`
- [x] Green: `git rm` 544 unreferenced screenshot dumps under `docs/ux-research/screenshots/` while keeping all 185 referenced images
- [ ] CI green, owner review and merge

## Walkthrough

Recorded the owner's decision to prune `docs/ux-research/screenshots/` rather than migrate to Git LFS in ADR 0008, added the contract test `testing/unit/tests/largeBinariesContract.test.ts` following Red -> Green TDD, and removed 544 unreferenced screenshot dumps (~65.4 MiB) while preserving every image referenced across `docs/ux-research/*.md`, `docs/manual/README.md`, and `docs/guides/user-guide.md`.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-05 | **Chore/Testing (Chore 10.1.4, #724)**: ADR 0008, large-binary contract test, and pruning unreferenced UX research screenshots. | 1.0 |
