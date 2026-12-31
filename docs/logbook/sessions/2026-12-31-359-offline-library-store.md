# Story 4.3.3, #359: local library store

## Tasks

- [x] Feature text in line with the issue, failing tests first
- [x] `lib/offline/libraryStore.ts`: one owner, reading, wipe, schema versions, size
- [ ] Sync engine that fills the store (Story 4.3.4, #360)

## Walkthrough

The store holds one user's text library in IndexedDB. Opening it for another user wipes it first; each read and write checks the owner in its own transaction, so a late write of a sync after sign-out fails instead of putting rows back. A write batch is stored completely or not at all.

Songs are stored in the detail shape of the song page, so the list card and the song page come from one row. Two functions are not in the issue: `openStoredLibrary()` for the offline shell, which cannot ask the server who is signed in, and `needsFullSync` on the opened library.

For Story 4.3.4: a batch adds or replaces rows by id. Songs, songbooks and playlists that the user can no longer see still have to be removed by the sync. The guard against an open that is busy during a wipe works within one tab; with several tabs the sync has to check that the session still exists before it opens the store and before its last batch.

An independent review found that race, a different order for ties than online, and connections that stayed open after an error; all fixed.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-31 | **Feature/Offline (Story 4.3.3, #359)**: IndexedDB store with tests. (estimate) | 1.0 |
