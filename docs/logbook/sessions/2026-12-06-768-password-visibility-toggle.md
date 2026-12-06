# Story 6.1.42, #768: show/hide toggle on all password fields once a character is entered

## Tasks

- [x] Create issue [#768](https://github.com/demeesterroeland/sacred-fire-songs/issues/768) under Epic 6.1 and branch `feat/768-password-visibility-toggle`
- [x] Add BDD spec (`testing/bdd/features/ux-v2-password-visibility.feature`) and red → green unit/RTL tests (`testing/unit/tests/components/auth/passwordVisibility.test.tsx`, `testing/unit/tests/lib/design/soberAccount.test.tsx`)
- [x] Extract shared `PasswordInput` (`components/ui/password-input.tsx`) and replace all raw `type="password"` inputs across auth and security settings forms
- [x] Sync design doc, epic & user stories, and changelog fragments
- [ ] Run full CI verification suites and open PR into `develop`

## Walkthrough

Extracted a shared `PasswordInput` component (`components/ui/password-input.tsx`) wrapping `Input` with a 44 px (`size-tap`) icon button using semantic design tokens and existing 8-locale labels (`settings.security.showPassword` / `hidePassword`). The toggle stays hidden while the input is empty, appears once a character is entered (`EyeOff` while masked, `Eye` while revealed, with `aria-pressed`), resets back to masked if the field is cleared, and supports an optional trailing slot (`endAdornment`) so `LoginForm` preserves its `Forgot` link alongside the toggle. Wired `PasswordInput` across all six password forms (`LoginForm`, `SignUpForm`, `FinishRegistrationForm`, `app/auth/update-password/page.tsx`, `UpdatePasswordForm`, and `SecuritySettings`).

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **UX / Auth (Story 6.1.42, #768)**: Shared `PasswordInput`, rollout across all 6 password forms, RTL/BDD tests, and documentation fragments. (estimate) | 1.0 |
