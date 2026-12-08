# Story 8.1.6, #712: lyrics and chords over MCP

## Tasks

- [x] Tool `get_song_version` with `chordpro`, `text` and `lyrics-only`, transpose (semitones or key) and capo
- [x] Resource `sfs://songs/{id}/versions/{versionId}` and prompt `explain_song`
- [x] Scope refusals for resources and prompts, errors without internal detail
- [x] Vitest, BDD (`@unit`, and `@seed` on a local stack), design doc fragment
- [ ] Review and merge

## Walkthrough

An AI client can now fetch a song in the key it is asked for. The text comes from the parser and the transposer of the song page, so the chords are spelled as on screen and `text` shows what the page shows (no tablature; `chordpro` keeps it). A target key needs a key to start from and the same mode; otherwise the tool says so and asks for semitones. A capo changes the shapes and keeps the sound, taking the stored capo into account. Nothing is written, so a read over MCP never counts as a view. No migration was needed.

For the owner to confirm: transpose and capo are open to every caller with `songs:read`, while the song page offers transpose to musicians, experts and admins only.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **Feature/MCP (Story 8.1.6, #712)**: tool, resource, prompt, tests and docs. (estimate) | 2 |
