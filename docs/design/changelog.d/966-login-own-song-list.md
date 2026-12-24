---
file: docs/design/application-analysis&design.md
date: 2026-12-24
---
Fix (#966): a guest who signs in sees their own song list at once. `lib/auth/queryCacheOwner.ts` remembers per query client whose data the cache holds; guest to member marks the song list, favourites, filter and browse counts, song pages and takes stale once (the song list shares one key for guests and members), person A to person B makes B the `useAuth` user at once and clears the cache, the Add Song draft and the cached PDFs, and a repeated `SIGNED_IN` for the same person (a tab becoming visible again) changes nothing and costs no query. New key prefixes `SONG_KEYS.allGlobalFilterCounts()`, `allDetails()`, `allRecordings()`; mutations mark the filter counts stale with the prefix. §6.2 gets a bullet.
