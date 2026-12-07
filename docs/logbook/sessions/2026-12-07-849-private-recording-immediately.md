# Story 4.6.11, #849: making a recording private takes effect immediately

## Tasks

- [x] Check on a throwaway Supabase stack what an old signed link does after a take became private
- [x] Access check at every play of somebody else's take, five-minute links, renewal of expired links
- [x] Refresh on return to the tab (song page and singer profile), messages in 8 languages
- [x] BDD (`@unit`, `@seed`, one `@e2e`), Vitest, design doc and manual
- [ ] CI green, owner review and merge
- [ ] Owner check on a real iPhone: first play of a guest take, resume after more than five minutes, lock-screen play

## Walkthrough

A guest kept a one-hour link made when the list loaded, so a take that had become private still played. Signing a link with the viewer's own session is now the access check, made at the moment of play (`lib/player/takePlayback.ts`); the storage policies were already right, no migration. Measured on a throwaway stack: after a take became private, a new signing request is refused at once, but a link signed before keeps working (full and range requests) until it expires. Links for others therefore live five minutes instead of an hour. iOS Safari behaviour is built on its documented rule (an element touched inside a tap may start later) and was not tried on a device.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Feature/Recording (Story 4.6.11, #849)**: probe, playback logic, lists, tests and docs. (estimate) | 4.0 |
