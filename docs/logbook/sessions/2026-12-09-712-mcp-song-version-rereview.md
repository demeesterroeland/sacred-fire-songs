# Story 8.1.6, #712: re-review findings and merge with develop

## Tasks

- [x] Merge `develop` (Story 8.1.5, #711) into the branch
- [x] `lyrics-only` keeps the words around a tablature that is never closed
- [x] `lyrics-only` gives no chord grid or tablature rows (grids without directives, `X` mutes, words behind a tablature string)
- [ ] CI green, owner review and merge

## Walkthrough

Both stories had built their own registry for resources and prompts. They are now one: a file per entry under `lib/mcp/resources/` and `lib/mcp/prompts/`, as for tools, and both kinds answer errors the same way, so a client sees the error code once. The server offers the two resource templates and the two prompts.

A tablature or grid block ends only at its own kind of end directive and never runs past the start of another block. A grid row outside a block is dropped only when it starts with a bar and holds nothing but chords and grid signs, so a sung line between bars stays.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-09 | **Fix/MCP (Story 8.1.6, #712)**: merge with develop and the two `lyrics-only` findings. (estimate) | 1 |
