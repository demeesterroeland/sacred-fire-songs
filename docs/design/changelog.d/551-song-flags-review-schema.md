---
file: docs/design/db-schema.sql
date: 2026-12-06
---
Review of PR #792 (#551), section 9: fn_recompute_song_flags is plpgsql and locks the song row (FOR NO KEY UPDATE) before it recomputes, so two transactions writing two versions of one song no longer leave stale flags; fn_sync_song_flags recomputes the two songs of a move in id order; EXECUTE on fn_has_chords, fn_split_alternative_chords and fn_version_has_melody is revoked from public, anon and authenticated; fn_has_chords writes its whitespace class as \u escapes instead of raw invisible characters.
