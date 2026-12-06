---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 6.1.43 (#770): remember preferred sign-in mode (`magic-link` vs `password`) in cookie `sfs_login_mode` via `lib/auth/loginMode.ts`, hydrated server-side in `app/auth/login/page.tsx` and updated on toggle in `LoginForm`, with tests in `testing/unit/tests/auth/loginMode.test.tsx` and `testing/bdd/features/ux-v2-remember-login-mode.feature`.
