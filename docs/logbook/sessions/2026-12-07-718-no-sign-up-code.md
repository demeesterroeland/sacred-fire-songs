# No code field after sign-up (before #718)

## Tasks

- [x] Remove the code field, its divider and its button from `/auth/sign-up-success`
- [x] Remove the unused texts in 8 languages
- [x] Vitest, design doc, guest guide
- [ ] Review, owner check and merge

## Walkthrough

After signing up, the page asked for a 6-digit code, but the confirmation e-mail has only a link. A tester looked for a code that was never sent. The owner decided to remove the field for now. The link works as before; #718 later changes it to a page with a confirm button.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Fix/Auth**: code field after sign-up removed, tests and docs. (estimate) | 0.5 |
