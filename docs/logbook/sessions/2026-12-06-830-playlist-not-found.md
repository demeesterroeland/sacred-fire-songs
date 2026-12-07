# #830: "Playlist not found" page

## Tasks

- [x] Failing unit test, corrected E2E test and scenario
- [x] Playlist not-found page with text in 8 languages
- [x] Design document and changelog fragment
- [ ] CI green, owner review and merge

## Walkthrough

A private or missing playlist showed the generic "Page not found", while the scenario in `song.feature` said "Song Not Found". The owner chose "Playlist not found". The playlist route now has its own not-found page with the shared `NotFound` component. Private and missing playlists show the same text, so the page does not reveal that a private playlist exists.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Fix/Playlists (#830)**: not-found page, 8 languages, tests and docs. (estimate) | 0.5 |
