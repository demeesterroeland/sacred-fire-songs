# Story 7.1.8 / D5.1, #558: take public consent and public-song invariants

## Tasks

- [x] Added a failing pgTAP recording test for consent, private-song, privacy-cascade, and signed-in audience invariants
- [x] Added the database migration and kept the fresh-install schema synchronized
- [x] Updated the design document and story status
- [ ] CI, owner review and merge

## Walkthrough

The database now repairs inconsistent public takes, requires consent with a CHECK constraint, refuses public take writes on private compositions, and hides public takes when a composition becomes private. Signed-in and guest table/storage read rules now use the same consent and public-song audience rule while preserving owner and share access.

## Time

| Date | Activity | Hours |
| ----- | -------- | ----- |
| 2026-12-06 | **Database/Story 7.1.8 (#558)**: red pgTAP test, migration, fresh-install schema and documentation | 4.0 |
