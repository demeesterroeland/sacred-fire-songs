# Story 4.6.12, #892: the singer can hear the recording they are added to

## Tasks

- [x] Migrations `20261208010000_singer_can_listen.sql` and `20261208020000_no_invitation_for_unheard_recording.sql`
- [x] Switch in the singer dialog, hints for a private song and a public recording, texts in 8 languages
- [x] Invitation e-mail and privacy text in 8 languages
- [x] BDD, pgTAP, Vitest, design doc, manual
- [ ] Review, owner check and merge

## Walkthrough

On beta an invited singer signed up and found an empty profile: the recording was linked but private, and being linked gives no right to listen. The owner decided that adding a singer also shares the recording, unless the owner turns that off. The choice is kept on the recording and a database trigger makes the share, so the dialog, a confirmed address and server code behave the same. An invitation that would lead to an empty profile is no longer sent. While building, a suspended singer turned out to stop the owner from making a recording private; that has its own scenario now.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **Feature/Recording (Story 4.6.12, #892)**: database, dialog, e-mail, tests and docs. (estimate) | 4 |
