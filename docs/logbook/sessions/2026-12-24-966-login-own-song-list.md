# Fix, #966: the own song list right after signing in

## Tasks

- [x] Red: unit test on `useAuth` (guest → member, same person again, unknown first event, person A → B, sign-out → B)
- [x] Green: `useAuth` tracks whose cache it holds and invalidates the song list, favourites and filter counts on guest → member
- [x] Check the login form's navigation (`router.push`, no cached guest route in the client router cache)
- [x] Design document §6.2 bullet and changelog fragment
- [x] Review fixes (Gemini): A → B makes B the user at once and clears draft and PDFs; whose cache it is per query client (`lib/auth/queryCacheOwner.ts`); song pages and takes stale on guest → member; filter counts prefix in four mutations; sharper tests
- [ ] CI green, owner review and merge

## Walkthrough

The song list is cached by react-query under one key for guests and members, with a stale time of 60 seconds. `useAuth` only cleared the cache on `SIGNED_OUT`, so a guest who signed in within a minute of viewing the list came back to the guest list, without their private songs and drafts.

`useAuth` now keeps a ref `cachedFor` (a person id, `null` for a guest, `undefined` while unknown). On `SIGNED_IN`, `TOKEN_REFRESHED` and `USER_UPDATED` it reads the person from the event's session: guest → member invalidates `SONG_KEYS.all()`, `allFavorites()`, `allGlobalFilterCounts()` (new) and `allGlobalBrowseCounts()`; person A → person B clears the whole cache; the same person again changes nothing, so a tab refocus costs no live query. A caller without a server view (`useAuth()`) learns its starting state from its first session answer and does not invalidate on it. Sign-out sets the ref to guest and still clears the cache. The three per-person keys (favourites, filter counts, browse counts) were already keyed by user id; only the song list key is shared.

Review round (independent review, Gemini): (1) `setUser((prev) => prev || …)` kept person A as `user` while B was signed in, so queries keyed by `user?.id` ran for A; the user now follows the session at once and A → B also clears the song draft and cached PDFs. (2) The ref per hook ran the transition once per hook (each invalidation cancelling the refetch of the previous one) and a remount with the server view of a guest reset it; the state moved to a `WeakMap` per `QueryClient`. (3) Song detail (`['song', *]`) and takes (`['song-recordings', *]`) carry no person id and were not covered by `SONG_KEYS.all()`; both are now stale on guest → member (`allDetails()`, `allRecordings()`). (4) Tests: hard `isInvalidated` assertions, an active `useQuery` observer, `USER_UPDATED`, an unknown start state resolved by the first session answer. (5) Four mutations marked `SONG_KEYS.globalFilterCounts()` (no id) stale, which never matched the signed-in person's counts; they use `allGlobalFilterCounts()`.

Checked: the login form only calls `router.push` after `signInWithPassword`. The header's `useAuth` (root layout, started as guest) sees the `SIGNED_IN` before the push, so the list is stale when `/songs` opens. The page is dynamic (cookies) and `next.config.ts` sets no `staleTimes`, so the client router cache does not serve the guest page either.

Gherkin scenarios of the issue are covered by `testing/unit/tests/hooks/useAuthSignInCache.test.tsx` (the e2e flow was not run: heavy, the unit test drives the same auth event).

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-24 | **Fix (#966)**: the own song list right after signing in: red test, `useAuth` cache sync, docs. (estimate) | 1.0 |
