# #852: docs:release stops when a story is described in another section

## Tasks

- [x] Red test: a story described in another section still gets its progress bullet
- [x] Fix: only the target section is searched for an existing bullet
- [x] Contract test: every committed story fragment can be folded into the documents
- [ ] CI green, review, owner merge

## Walkthrough

`npm run docs:release` stopped on `develop` for stories 3.6.7 and 3.6.9. Each had a description bullet in the section of its feature, and `addProgressBullets` took that for the status line. It now looks only in the section the fragment names. The fragments were already checked for their format in CI; they are now also applied to the real documents in memory, so a fragment that does not fit fails on its own PR.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Docs release (#852)**: reproduction, fix, contract test. (estimate) | 0.5 |
