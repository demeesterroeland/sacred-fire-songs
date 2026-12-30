# Story 7.1.1, #551: song flags derived in the database

## Tasks

- [x] Parity test first: the SQL rule and `hasChords()` / `versionHasMelody()` / `songFlags()` give the same answers on one fixture list (PGlite), then migration `20261206150000_song_flags_rule.sql` (`fn_has_chords`, `fn_split_alternative_chords`, `fn_version_has_melody`)
- [x] `@seed` scenarios of the issue's Gherkin (plus a contributor on another owner's song and a moved version) first, then migration `20261206150100_song_flags_trigger.sql` (`trg_sync_song_flags`, backfill)
- [x] pgTAP first (a written flag is derived again, security of the functions), then `trg_derive_song_flags` and `fn_song_flags`
- [x] RTL test first, then `SongForm` no longer writes `has_chords` / `has_melody` or reads the other versions
- [x] `db-schema.sql` section 9, design doc §5.1 A and §7.5, importer guide, story status, changelog fragments
- [ ] CI green, cross-review by another Claude model, owner review and merge

## Walkthrough

`compositions.has_chords` / `has_melody` ("any version has chords / a melody source") were computed in the browser by `SongForm` from a read of the other versions, so two people saving two versions at once, seeds and imports could leave them wrong, and the chord rule existed twice (TypeScript and a `pg_temp` copy in the one-off recompute migration of Nov 6).

The rule is now permanent SQL: `public.fn_has_chords` mirrors `hasChords()` including the alternative chords of Story 6.2.16 (`[A7/C7]`, `A7/C7 D` chord lines), which the old `pg_temp` copy did not count; `fn_version_has_melody` mirrors `versionHasMelody()`. A parity test (`testing/unit/tests/lib/songs/songFlagsParity.test.ts`) loads the rule migration into PGlite and compares both rules on chord, melody and whole-song fixtures, so it runs in CI without a database.

Two triggers make the flags derived data: `trg_sync_song_flags` on `song_versions` (after insert, delete, and updates of the content, links, melody notation or `composition_id`; a move recomputes both songs) and `trg_derive_song_flags` on `compositions` (before insert or a write of the flags: the written value is replaced by what the versions give). The version trigger is `SECURITY DEFINER`: a contributor may save their version on a song they do not own, and row-level security would otherwise skip the song's update without an error. The helper functions have no API grants. The migration recomputes every song once, so songs whose only chords are alternatives now get `has_chords = true`.

`SongForm` sends neither flag on create or edit and no longer reads the other versions. `lib/songs/versionFlags.ts` stays as the TypeScript mirror (reader preview, parity test). The explicit flag writes inside `fn_link_song_as_version` and the seeders are left as they are: the compositions trigger replaces them with the derived values. #552 (atomic `save_song`) is not started.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Domain integrity / Song flags (Story 7.1.1, #551)**: SQL rule + parity test, version and composition triggers, BDD seed + pgTAP, form change, schema and docs. (estimate) | 3.0 |
