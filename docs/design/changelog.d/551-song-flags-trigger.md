---
file: docs/design/db-schema.sql
date: 2026-12-06
---
Story 7.1.1 / D1.1 (#551), migrations 20261206150000_song_flags_rule.sql and 20261206150100_song_flags_trigger.sql: compositions.has_chords / has_melody are derived in the database. Section 9 replaces the pg_temp chord helper with the permanent functions fn_has_chords, fn_split_alternative_chords (alternative chords such as "[A7/C7]" now count, like hasChords()) and fn_version_has_melody, plus fn_song_flags and fn_recompute_song_flags (no API grants); trigger trg_sync_song_flags (SECURITY DEFINER, after insert / delete / content, media or composition_id update on song_versions) recomputes the song's flags (both songs on a move), and trigger trg_derive_song_flags (before insert / update of the flags on compositions) replaces any written value with the derived one. Every song is recomputed once at the end of the section.
