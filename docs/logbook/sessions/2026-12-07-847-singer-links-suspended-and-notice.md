# Stories 3.6.12 and 4.6.10, #847 and #848: suspended accounts and singer notifications

## Tasks

- [x] #847: red/green per behaviour (search, singer link, share, credited address, invitation, reactivation)
- [x] #848: red/green per behaviour (notification, grouping, self, privacy, daily limit, restore, failure, suspended, bell, account menu)
- [x] `db-schema.sql`, design document, stories, changelog fragments, 8-locale texts
- [ ] CI green, owner review and merge

## Walkthrough

**Suspended accounts (#847).** Not offered in the singer and share search. Two database triggers refuse a new singer link or share for every writer; they lock the profile row `FOR SHARE`, so a suspension and a link at the same moment run one after the other (checked by hand with two connections). Crediting a suspended account's address links nothing, sends nothing and shows the owner the same status as another address. The typed address stays on the recording, and reactivation links it.

**Singer notification (#848).** One in-app notification per owner per moment of linking, at most one per owner and singer per 24 hours (private record, so dismissing it does not reset the limit). It names the song only when the singer may open it, carries no recording name or address, and opens the singer's own profile page. The account menu has "My profile".

**For the owner to confirm:** the 24-hour limit also silences a second, different recording by the same owner on the same day; a private recording is counted in the notification but not listed on the singer's profile page.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Feature/Recording (Stories 3.6.12 and 4.6.10, #847, #848)**: database guards, singer notification, account menu, tests and docs. (estimate) | 3.5 |
