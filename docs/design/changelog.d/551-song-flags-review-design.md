---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Review of PR #792 (#551): §5.1 A says fn_recompute_song_flags locks the song row before it computes (concurrent version saves are serialised, a move locks both songs in id order), that the rule helpers are not callable by anon / authenticated, and that the reader is the TypeScript rule's user (no form preview); §6.19 no longer says the merge ORs has_chords / has_melody: the database derives them from the moved versions.
