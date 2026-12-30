# Story 6.1.43, #770: remember preferred sign-in mode via cookie

## Tasks

- [x] Create issue [#770](https://github.com/demeesterroeland/sacred-fire-songs/issues/770) under Epic 6.1 and branch `feat/770-remember-login-mode`
- [x] Add BDD spec (`testing/bdd/features/ux-v2-remember-login-mode.feature`) and red → green RTL + SSR tests (`testing/unit/tests/auth/loginMode.test.tsx`)
- [x] Implement `lib/auth/loginMode.ts`, SSR cookie hydration in `app/auth/login/page.tsx`, client persistence in `components/login-form.tsx`, and re-login resilience in `e2e/tests/i18n/i18n.spec.ts`
- [x] Sync design doc, epic & user stories, and changelog fragments
- [ ] Complete CI verification and open PR into `develop`

## Walkthrough

Added `lib/auth/loginMode.ts` (`LOGIN_MODE_COOKIE = 'sfs_login_mode'`, `resolveLoginMode`, `readLoginModeCookie`, `serializeLoginModeCookie`) reusing `@/lib/i18n`'s `readCookie`. Updated `/auth/login` (`app/auth/login/page.tsx`) to read the cookie on the server and pass `initialMode` to `LoginForm`, and updated `LoginForm` (`components/login-form.tsx`) to initialize from `initialMode` (falling back to `document.cookie`) and persist `sfs_login_mode` whenever the user switches between Magic Link and Password. First-time visitors and unknown cookie values keep Magic Link as the default.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **UX / Auth (Story 6.1.43, #770)**: Cookie helper, SSR + client login mode persistence, RTL/SSR/BDD tests, E2E test compatibility, and documentation fragments. (estimate) | 0.75 |
