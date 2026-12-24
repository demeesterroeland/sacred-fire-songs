---
file: docs/design/application-analysis&design.md
date: 2026-12-24
---
Fix (#966): a guest who signs in sees their own song list at once. `useAuth` remembers whose query cache it holds; guest to member marks the song list, favourites and filter counts stale (the song list shares one key for guests and members), person A to person B clears the cache, and a repeated `SIGNED_IN` for the same person (a tab becoming visible again) changes nothing and costs no query. New key prefix `SONG_KEYS.allGlobalFilterCounts()`. §6.2 gets a bullet.
