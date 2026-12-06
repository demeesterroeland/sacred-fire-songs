# Story 7.1.12, #751: every artist added to a song is saved

## Tasks

- [x] Red: `@seed` scenarios (`testing/bdd/features/songs/artist-creation.feature`) and pgTAP suite (`supabase/tests/database/artists.test.sql`) for literal, normalised artist matching
- [x] Green: migration `20261206140000_artist_find_or_create.sql` (`fn_artist_name_key`, unique index `categories_artist_name_key`, merge of existing duplicates, `fn_ensure_artist_categories`) and `db-schema.sql`
- [x] Red → green: a similar name ("José" next to "Jose") gets its own artist with a free slug suffix; names without Latin letters get a stable hashed slug (`fn_artist_slug`)
- [x] Red → green: `ensureArtistCategoryIds` calls the database function and rejects with `ArtistNotSavedError` instead of dropping an artist
- [x] Red → green: the song form saves the artists before any other write and shows `errors.artistNotSaved` (8 locales)
- [x] Design doc, story status, glossary entry **Artist**, changelog fragments
- [ ] CI green, cross-review by another Claude model, owner review and merge

## Walkthrough

The song form created artist sub-categories from the browser: an unescaped `ilike` lookup (so `_` and `%` matched other artists), an insert with an accent-folded slug (so "José" collided with "Jose" on `slug UNIQUE`), and an ignored insert error, so the artist silently vanished from the song. Check-then-insert also raced between saves.

Now one SECURITY INVOKER function, `fn_ensure_artist_categories(text[]) → uuid[]`, does the find-or-create in the database. The artist identity is `fn_artist_name_key(name)`: lower case, single spaces, trimmed, accents kept (the same rule as the artist filter, which already ignores case and spacing). It matches with `=`, so wildcards are plain characters. A unique index on `(parent_id, fn_artist_name_key(name))` for `artist-%` slugs makes concurrent saves converge on one row: the insert uses `ON CONFLICT DO NOTHING` and then reads the row back. A new artist whose slug is taken by a different name tries `-2`, `-3`, … (up to 100). A name with no Latin letter or digit gets `artist-<12 hex of md5(normalised name)>` instead of the old `Date.now()` fallback. Any name that still cannot be saved raises; the client turns any error, or fewer ids than names, into `ArtistNotSavedError` (`sfs_artist_not_saved`).

The form now calls the artist step first in both create and edit, so a refused artist leaves nothing half-written (before, an edit had already unlinked all categories). This keeps the fix contained for #552, which can move the same function call into an atomic `save_song`.

Assumptions for the owner: "José" and "Jose" are two artists (accents count, as the acceptance criteria say), while "cari  EL" is the existing "Cari El". The migration merges any existing artist categories that share a normalised name (keeps the oldest, moves the song links); the local seed has none. The glossary now has an **Artist** entry on how `original_author`, `authors[]` and the artist categories relate; choosing one model is left for #557 / #744.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Fix/Songs (Story 7.1.12, #751)**: database find-or-create for artists, slug collisions, no silent drop, form error, tests and docs. (estimate) | 3.0 |
