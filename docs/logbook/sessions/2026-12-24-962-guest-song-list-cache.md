# Perf, #962: cache the song list for guests

## Tasks

- [x] Find where the song list and the public count are read (`/songs` server render, browser refresh, root layout, filter counts)
- [x] Red → green: `lib/songs/guestSongs.ts` (public-only cached list and counts, anonymous cookieless client, tag `songs`, 5 minute TTL)
- [x] Guests read the cache in `fetchSongsServer` and `getPublicSongCount`; signed-in people stay live
- [x] Guests' browsers read `GET /api/songs/public` and `GET /api/songs/public/counts`
- [x] Edits expire the cache: link, accept suggestion and delete actions, plus `revalidateSongCatalog` for song form, delete hook and "make public"
- [x] Measured on a private local stack with `pg_stat_statements`
- [ ] CI green, independent review, owner review and merge

## Walkthrough

One PostgREST query (the song list with versions and categories) was about 90% of the production database time, and the public count in the root layout ran on every page view. Most of that traffic is guests and crawlers, and the list is the same for all of them.

The guest list and the counts are now read once per 5 minutes with `unstable_cache` (tag `songs`). The client is anonymous and cookieless, the queries add `is_public = true` on top of row-level security, and the cache key has nothing user specific, so a private song cannot enter the cache. A signed-in person never reads from it. The list is stored as gzip + base64 (the data cache refuses entries above 2 MB). Edits expire the tag at once; edits outside the app (a catalogue import) show up after the TTL.

Verified on a private local Supabase stack (200 songs, 164 public) against a production build: 30 guest rounds of `/songs`, `/api/songs/public` and `/api/songs/public/counts` with a warm cache sent 0 queries on `compositions` to the database (`pg_stat_statements` reset before the run); the same 30 list requests through the Supabase proxy, the way guests' browsers worked before, sent 30. The guest list held 164 rows and no private one; the member's page held a private song the guest page did not. The `revalidateSongCatalog` action refused a guest and, for a member, made an edited title show in the cached list straight away.

Not covered by an automated test: the three browser call sites of `notifySongCatalogChanged` (song form, "make public"); `useDeleteSong` is tested. Home's "Recently added" row (`recentlyAddedQuery`) still reads the database per page view; it is a small query and out of scope here.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-24 | **Perf (#962)**: guest song list cache, routes, invalidation, local measurement. (estimate) | 3.0 |
