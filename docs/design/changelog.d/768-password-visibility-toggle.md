---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 6.1.42 (#768): extract shared `PasswordInput` (`components/ui/password-input.tsx`) with a 44 px show/hide toggle shown only when a character is entered (`EyeOff` when masked, `Eye` when revealed, resets to masked when cleared) across all 6 password forms (`LoginForm`, `SignUpForm`, `FinishRegistrationForm`, `/auth/update-password`, `UpdatePasswordForm`, `SecuritySettings`), backed by `passwordVisibility.test.tsx` and `testing/bdd/features/ux-v2-password-visibility.feature`.
