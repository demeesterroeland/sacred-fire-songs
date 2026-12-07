# #880: a warning when no singer invitation is sent

## Tasks

- [x] The save tells the dialog that no invitation went out, without the cause
- [x] Warning in the dialog, texts in 8 languages
- [x] `INVITE_PLUS_ALIASES_SEPARATELY` for test servers, off by default (migration `20261207050000_singer_invite_separate_aliases.sql`)
- [x] Vitest, BDD, pgTAP, design doc, manual
- [ ] Review, owner check and merge
- [ ] Switch the setting on for the test server

## Walkthrough

A tester credited a second `+` alias of a mailbox that had been invited the day before. The 30-day rule held the e-mail back and the app said only "Singer saved.". Until now the browser was never told what became of an invitation, so that nobody could find out whether an address had been invited before. The owner decided that a silent failure is worse; the warning has one text for every cause, so it does not say which rule applied, and a linked member still looks like a mailed stranger. The alias setting is a server variable and an argument of the database function, not a check on the environment's name, so the production rule stays the default everywhere.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Feature/Recording (#880)**: warning, alias setting, tests and docs. (estimate) | 1.5 |
