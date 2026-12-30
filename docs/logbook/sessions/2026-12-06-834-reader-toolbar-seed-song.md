# #834: fixed seed song for the reader toolbar test

## Tasks

- [x] Find the cause of the failed full E2E run on develop
- [x] Open a fixed seed song instead of the first random one
- [ ] Full E2E run green, owner review and merge

## Walkthrough

The test opened the alphabetically first public song with chords. Most test songs are random, and in the failed run that song had one lyric line, so the test had nothing to compare. It now opens "Danza del Cielo Curandero", which is always seeded with the same four chord lines. No app code changed.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Test/Reader (#834)**: cause of the failed run and fixed seed song. (estimate) | 0.25 |
