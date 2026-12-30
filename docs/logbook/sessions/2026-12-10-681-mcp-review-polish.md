# Epic 8.1, #681: optional review polish of the MCP server

## Tasks

- [x] One code for a refused tool answer: `forbidden` (was also `not_allowed`)
- [x] `reorder_playlist` and the app reorder with one database function
- [x] Admin access tokens: the switch follows a refresh, stable paging, audit log entries
- [x] `get_song_version`, its resource and `explain_song` follow the old id of a linked song
- [ ] CI green, owner review and merge

## Walkthrough

`forbidden` was chosen because it is what the client guide already named for a tool answer and what HTTP calls a 403.
`fn_reorder_playlist_items` is `SECURITY INVOKER`, so the row-level security of `playlist_items` decides as before,
and an item the caller may not change keeps its place without an error. The song lookup with redirect now lives in
`lib/mcp/findSong.ts`, used by `get_song` and the version readers.

Choices the owner may want to change: a revoke by an admin of their own token is not in the audit log (it is not an
action on someone else), and no screen lists the `mcp_switch_changed` entries (they have no target user). The two
migrations must be applied before the app of this release runs, as the reorder calls the new function.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-10 | **Fix/MCP (Epic 8.1, #681)**: review polish with tests, migrations and docs. (estimate) | 2.0 |
