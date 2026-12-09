# Story 3.6.14, #912: delete a user account

## Tasks

- [x] Migration `20261208030000_delete_accounts.sql`: request, undo, start and finish of a deletion
- [x] Removal of all files of one user (from #753), daily run endpoint, server actions
- [x] Panel, badge and history on the admin pages; *Delete My Account* in Settings, Security
- [x] E-mail to the person with the date and how to stop it (asked by the owner)
- [x] *Keep my account* button in that e-mail, the page behind it, and templates in `docs/design/emails/` (asked by the owner)
- [x] Texts and privacy page in 8 languages
- [x] BDD, pgTAP, Vitest, design doc, manuals, README
- [ ] Review, owner check and merge
- [ ] Name the backup period in the privacy text (to be confirmed)

## Walkthrough

An account could only be suspended. The owner decided what stays and what goes, and that a deletion can be undone for 14 days. A request therefore only blocks the account; a daily call from the server's scheduler does the rest. Files are removed first, because afterwards the database no longer knows whose they were. The app offers the deletion only when that daily call is set up, since otherwise nothing would ever be deleted.

The whole path ran once against a local stack: sign in, upload two files, ask for the deletion, sign-in refused, daily run too early (nothing happened) and when due (files, account and address gone).

Somebody who asked for the deletion themselves can undo it from the e-mail. They cannot sign in, so the link carries a signature that fits only this request. The page asks for one more tap, because mail programs open links to check them.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **Feature/Admin (Story 3.6.14, #912)**: database functions, daily run, screens, texts, tests and docs. (estimate) | 6 |
