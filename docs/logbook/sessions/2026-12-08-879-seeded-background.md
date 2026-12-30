# Issue #879: the Background of song.feature checks the seeded database

## Tasks

- [x] Scenarios for a database without an account, a role, a category, an anchor song or enough songs (red)
- [x] The three Background steps check the database for `@seed` scenarios (green)
- [ ] CI green, review, owner merge

## Walkthrough

The three Background steps of `song.feature` did nothing, so they passed on an empty database. For `@seed` scenarios they now check each account with its role, the seven parent categories, the anchor songs and the number of songs. A failure names what is missing. `@unit` scenarios share the Background but have no database; for them the steps still only describe the setting.

Three admin features use the same accounts step, so their `@seed` scenarios are checked too.

The new scenarios run the same step functions, with the values read from `song.feature`, so they also notice when the steps do nothing again (review finding).

Checked on a throwaway stack: with one category renamed, 13 scenarios fail on the Background with its name; with one account renamed, 64 do.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **Test (#879)**: Background checks and their scenarios. (estimate) | 0.5 |
