---
file: docs/design/db-schema.sql
date: 2026-12-06
---
Chore #695 (review of PR #802): `public.fn_has_chords` also counts chords written with ♭/♯ and `ma7` (`[B♭]`, `[Cma7]`, `F♯m  B♭` above the lyrics), as `hasChords()` does; migrations `20261206170000_song_flags_rule_spellings.sql` and `20261206170100_song_flags_backfill_spellings.sql` (backfill of the stored flags).
