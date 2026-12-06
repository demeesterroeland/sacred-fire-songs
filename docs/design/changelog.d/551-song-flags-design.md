---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 7.1.1 / D1.1 (#551): §5.1 A documents that compositions.has_chords / has_melody are derived by the database (rule functions fn_has_chords / fn_version_has_melody, triggers trg_sync_song_flags on song_versions and trg_derive_song_flags on compositions, parity test with lib/songs/versionFlags.ts); §7.5 notes that the song form no longer writes the flags or reads the other versions to compute them.
