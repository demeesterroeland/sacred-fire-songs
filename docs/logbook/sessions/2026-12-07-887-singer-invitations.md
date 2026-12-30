# Story 3.6.13, #887: admins see which singers members invited

## Tasks

- [x] Migration `20261207070000_admin_singer_invitations.sql`: list with partly hidden addresses, one full address with a history entry
- [x] Page `/admin/singer-invitations` with filter and pages, tab, history line, texts in 8 languages
- [x] Privacy text in 8 languages
- [x] BDD, pgTAP, Vitest, design doc, manual
- [ ] Review, owner check and merge

## Walkthrough

The invitation record was closed to everybody, so an admin could not answer "did my singer get the e-mail?" without database access. The owner asked for a list in this release. The table stays closed: two database functions check for an active admin and hide most of each address before it leaves the database. Opening a full address is a separate call that also writes the history entry, so one cannot happen without the other. Addresses that already belonged to a member are left out, because nobody was invited.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Feature/Admin (Story 3.6.13, #887)**: database functions, page, tests and docs. (estimate) | 2.5 |
