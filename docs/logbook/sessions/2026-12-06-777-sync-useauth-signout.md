# Bug #777: sync useAuth when server clears a suspended session

## Tasks

- [x] File bug issue [#777](https://github.com/demeesterroeland/sacred-fire-songs/issues/777) and branch `fix/777-sync-useauth-signout`
- [x] Add red → green RTL hook tests (`testing/unit/tests/hooks/useAuthServerSync.test.tsx`) reproducing stale state after `initialUser` becomes `null`
- [x] Sync `initialUser` changes in `hooks/useAuth.tsx` and trigger `supabase.auth.signOut({ scope: 'local' })` + cache cleanup on `user → null` transitions
- [x] Update §6.7 of `application-analysis&design.md` and add changelog fragment
- [ ] Run CI verification suites and open PR into `develop`

## Walkthrough

When `lib/supabase/proxy.ts` expires `sb-auth-token*` via `Set-Cookie` and redirects a suspended account to `/auth/login?message=account_suspended`, `RootLayout` stays mounted and re-renders `Header` / `UserProfile` with `initialUser={null}`, without browser `onAuthStateChange` receiving `SIGNED_OUT`. `useAuth(initialUser)` now synchronizes `user` during render whenever `initialUser`'s user ID changes, and when `initialUser` transitions from an authenticated user to `null`, clears React Query, Add Song drafts, and PDF cache and invokes `supabase.auth.signOut({ scope: 'local' })` so sibling `useAuth()` callers (`Sidebar`, `GlobalSearchModal`) and `AudioProvider` clear immediately with no page refresh required.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Bug / Auth (#777)**: Impact analysis, `useAuth` server-session transition sync (`signOut({ scope: 'local' })`), RTL tests, and docs sync. (estimate) | 0.5 |
