---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Bug #777: `useAuth(initialUser)` (§6.7) now syncs when `initialUser` changes across soft navigations and calls `supabase.auth.signOut({ scope: 'local' })`, `clearPdfCache()`, `clearSongDraft()`, and `queryClient.clear()` when a server-cleared session transitions `initialUser` from a signed-in user to `null`, covered by `testing/unit/tests/hooks/useAuthServerSync.test.tsx`.
