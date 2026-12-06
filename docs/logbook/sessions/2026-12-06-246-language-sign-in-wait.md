# #246: the language test waits for the sign-in form

## Tasks

- [x] Find the cause of the failed full E2E run on develop
- [x] Wait for the password field instead of checking once for the switch button
- [ ] Full E2E run green, owner review and merge

## Walkthrough

The I18N-04 test for members checked once, right after the page load, whether the button "Sign in with password" was visible. In the failed run the form was not there yet, so the test skipped the switch and then waited for a password field that never came. It now switches until the password field is visible. No app code changed.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Test/i18n (#246)**: cause of the failed run and a wait for the sign-in form. (estimate) | 0.25 |
