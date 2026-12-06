# Story 7.1.12, #751: review follow-ups of #790

## Tasks

- [x] Red → green: `ensureArtistCategoryIds` reports only the database's refusal (hint `sfs_artist_not_saved`) as an unsaved artist; other errors pass through
- [x] Red → green: artist names are matched and stored in Unicode NFC (migration `20261206190000_artist_name_nfc.sql`, `db-schema.sql`, pgTAP)
- [x] Corrected the comments that called artist matching "the same rule as the artist filter"
- [x] Glossary **Artist** reworded; stale artist link on edit filed as #803
- [x] Red → green (review of #816): the merge migration runs in one explicit transaction, also under `scripts/db/run-migrations.sh`
- [ ] CI green, owner review and merge

## Walkthrough

#790 was merged before its review fixes were in, so they moved to a new branch. The client turned every error of the artist step into "an artist could not be added", which hid an expired session, a refused write or a network failure; it now checks the hint the function raises and rethrows the rest.

The database compared raw text, so "José" typed as "e" plus a combining accent became a second, identical-looking artist. Migration `20261206140000` was already on `develop`, so a new one drops the unique index, recreates `fn_artist_name_key` with `normalize(…, NFC)`, merges artists that now share a key into the oldest one (song links and sub-categories move along, each merge is logged with a notice), stores the remaining names in NFC, rebuilds the index and recreates `fn_ensure_artist_categories`. The merge was checked on a throwaway clone of the local database with an NFC/NFD pair that shared a song and had a sub-category: no link was lost, and a second run merged nothing.

The story row and design bullet were already on `develop` with #790, so they are corrected in place instead of moved to a story fragment.

Open for the owner: "Jose" and "José" are two artist categories but one artist in the filter and on the Artists page. Keep, or align?

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Fix/Songs (Story 7.1.12, #751)**: review follow-ups of #790: NFC artist names with merge, error pass-through, comments, glossary, issue #803. (estimate) | 1.5 |
