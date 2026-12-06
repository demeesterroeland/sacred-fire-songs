# Story 3.6.10, #719: force a password change after a one-time password

## Tasks

- [x] Probe the real auth server on a throwaway stack (same-password rule, sessions, metadata merge)
- [x] Red → green: proxy rule with an allow-list (`lib/auth/forcedPasswordChange.ts`) and its proxy wiring
- [x] Red → green: the flag is set together with the password in `inviteOrCreateUser` (create) and `regenerateUserOtp`
- [x] Red → green: `changePassword` (one admin call for password and cleared flag), `POST /auth/update-password/submit`, the "Choose a new password" page
- [x] 8-locale copy, BDD `@unit` and `@seed` scenarios, CI passes the local secret key to the seeded run
- [x] Sync design doc, story 3.6.10 and changelog fragments
- [ ] CI green, owner review and merge

## Walkthrough

An admin-made one-time password now always comes with the server-only flag `app_metadata.must_change_password` (set in the same auth call). The proxy reads the fresh flag from `auth.getUser()` (after the suspended-account check) and, while it is true, allows only the password page, its endpoint, the e-mail link handlers and, in the same-origin Supabase API proxy, sign-out, token refresh and reading the user. Page navigations redirect to `/auth/update-password?message=password_change_required&next=…`; everything else (server actions, data API, a password update through the auth API) answers 403.

The page posts to `POST /auth/update-password/submit`. For a flagged person the endpoint changes the password and clears the flag in one admin call, so there is no half-done state to recover from. Probing the auth server showed three things the design depends on: the person's own `updateUser` refuses the same password but an admin call accepts it (so a throwaway sign-in probe rejects the one-time password first), an admin password change ends the person's sessions (so the endpoint signs them in again with the new password, which also sets the cookies), and `app_metadata` is merged with `null` removing a key. A reset by e-mail uses the same page and endpoint, so it clears the flag too. Not covered by a browser test: the Playwright E2E database has no secret key, so the full browser flow is not run; the `@seed` scenarios cover the real auth server.

Decisions and known limit: the gate is an app gate, not a data barrier (the person owns the account and the auth API stays reachable with their token); the owner may want to confirm that ending the person's other sessions on the first change is acceptable.

Review round (PR !837): a person who changed the password stayed on the form in a production build because prefetched redirects are cached by the client router, so the page now leaves with a full document load (proved with `next build` + `next start` and the real client bundle in jsdom; the old behaviour reproduces, the fix lands on the wanted page for `/`, `/songs` and `/library/smart`). The one-time password probe fails closed, passwords over 72 bytes and known auth errors get their own messages, `GET /supabase-api/auth/v1/verify` is allowed, the proxy matcher no longer skips paths that only end in an image extension, and the password page always carries the notice and the sign-out button for a flagged person.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Feature/Auth (Story 3.6.10, #719)**: auth-server probing, proxy gate, change-password endpoint and page, 8-locale i18n, BDD specs, and docs. (estimate) | 4.0 |
