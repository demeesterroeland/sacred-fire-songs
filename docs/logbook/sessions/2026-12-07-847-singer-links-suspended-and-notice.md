# Stories 3.6.12 and 4.6.10, #847 and #848: suspended accounts and singer notifications

## Tasks

- [x] #847: red/green per behaviour (search, singer link, share, credited address, invitation, reactivation)
- [x] #848: red/green per behaviour (notification, grouping, self, privacy, daily limit, restore, failure, suspended, bell, account menu)
- [x] `db-schema.sql`, design document, stories, changelog fragments, 8-locale texts
- [x] Round 2: only openable recordings are announced; publishing announces; each recording once
- [x] Review fixes: member search privileges on a fresh install, reactivation retry and admin message, docs about what a suspension reveals
- [ ] CI green, owner review and merge

## Walkthrough

**Suspended accounts (#847).** Not offered in the singer and share search. Two database triggers refuse a new singer link or share for every writer; they lock the profile row `FOR SHARE`, so a suspension and a link at the same moment run one after the other (checked by hand with two connections). Crediting a suspended account's address links nothing, sends nothing and shows the owner the same status as another address. The typed address stays on the recording, and reactivation links it.

**Singer notification (#848).** One in-app notification per owner per moment of linking, at most one per owner and singer per 24 hours (private record, so dismissing it does not reset the limit). It names the song only when the singer may open it, carries no recording name or address, and opens the singer's own profile page. The account menu has "My profile".

**Owner decisions (Dec 7).** The 24-hour limit stays. A private recording gives no notification; publishing it does (this replaces "private recordings are counted"). A recording is announced to the same singer once, kept in the private table `singer_notice_recordings`.

**Review.** The fresh-install script had lost the REVOKE and GRANT of `search_users_for_sharing`; a contract test now checks the privileges of every function the two migrations create or replace. Compared with a fresh install of `develop`, only the new functions differ.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Feature/Recording (Stories 3.6.12 and 4.6.10, #847, #848)**: database guards, singer notification, account menu, tests and docs. (estimate) | 5.5 |
