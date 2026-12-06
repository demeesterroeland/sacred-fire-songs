---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 3.6.10 (#719): forced password change after a one-time password. Server-only flag `app_metadata.must_change_password` (set by `createUser` and `regenerateUserOtp`), proxy gate with an allow-list (`lib/auth/forcedPasswordChange.ts`), `POST /auth/update-password/submit` (`lib/auth/changePassword.ts`: new password and cleared flag in one admin call, one-time password refused, person signed in again), "Choose a new password" page, 8-locale copy, `testing/bdd/features/auth/forced-password-change.feature`.
