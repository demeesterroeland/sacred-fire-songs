# Story 8.1.5, #711: MCP search and browse tools

## Tasks

- [x] `search_songs`, extended `get_song`, `list_categories`, `list_songbooks`, `get_songbook`, `list_artists`
- [x] Resource `sfs://songs/{id}`, prompt `plan_playlist`, web links
- [x] 10-second limit on database requests of MCP callers (review of #914)
- [x] Vitest and Cucumber (`@unit`, `@seed`), design doc
- [ ] Cross-review, CI green, owner review and merge

## Walkthrough

All tools read with the caller's own client and reuse what the app's pages use: the song list search and filters, the song page query, the songbook queries, the artist index and the category tree. The songbook queries and the tree builder moved into modules that take a client, so pages and tools share them. No migration.

Decisions the owner may want to change:

- `hasRecording` is the song list's *Melody* filter (media link or melody notation). Members' takes are not exposed over MCP.
- `get_song` includes the lyrics of translations, because no other tool gives them. Lyrics of versions are left to `get_song_version` (#712).
- `list_categories` leaves out the *Artists* group; `list_artists` gives the authors, paged.
- `search_songs` loads the caller's whole catalog per call, like `/songs`. The rate limits bound it.

Noticed, not changed: the Artists page of the app reads at most 1000 songs (one request without paging).

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **MCP (Story 8.1.5, #711)**: search and browse tools, resource, prompt, tests and docs. (estimate) | 3.0 |
