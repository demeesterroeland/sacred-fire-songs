# Story 3.6.11, #766: regenerate one-time password for existing users

## Tasks

- [x] File Story 3.6.11 (#766) under Epic 3.6 (#257)
- [x] Add red → green core domain and server action tests (`regenerateUserOtp`)
- [x] Add red → green UI control (`AdminUserOtpControl`), `AdminUserAuditLog` support, and 8-locale i18n keys
- [x] Add BDD `@unit` and `@seed` scenarios (`docs/testing/admin-regenerate-otp.feature`)
- [x] Sync design doc, epic & user stories, and changelog fragments
- [ ] Complete CI and owner review; merge only after explicit approval

## Walkthrough

Admins can now regenerate a one-time password for existing active users from `/admin/users/[id]`. `regenerateUserOtp` (`lib/admin/regenerateOtp.ts` + `lib/actions/adminUsers.ts`) re-checks `checkAdminAccess()`, rejects self-reset, invalid/missing targets, and suspended accounts, generates a strict 20-character password via `generateOneTimePassword()`, updates Auth via `auth.admin.updateUserById`, and writes an `otp_regenerated` entry to `admin_audit_log` without ever storing the password. `AdminUserOtpControl` displays the generated password once inside a confirmation dialog with a copy button and clears it on close.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Feature/Admin (Story 3.6.11, #766)**: OTP regeneration core, server action, UI panel, audit history, 8-locale i18n, BDD specs, and docs. (estimate) | 1.5 |
