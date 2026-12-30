# Story 7.1.1, #551: review fixes of PR #792 (song flags)

## Tasks

- [x] B1: three `@seed @concurrent` scenarios (two connections, committed fixtures) first, then `fn_recompute_song_flags` locks the song row (`FOR NO KEY UPDATE`) before it recomputes; a move recomputes both songs in id order
- [x] S1: layout contract (no raw invisible or format Unicode in migrations and `db-schema.sql`) first, then the `\u` escapes of the whitespace class are back
- [x] S2: the parity test loads the newest migration that defines `fn_has_chords`
- [x] N1: pgTAP first, then EXECUTE on the three pure rule helpers is revoked from `anon` / `authenticated`
- [x] N3 / N4: wording of the TypeScript rule's user (the reader) and §6.19 of the design doc; changelog fragments
- [ ] CI green, re-review, owner merge

## Walkthrough

The recompute computed the flags from its own statement snapshot and took the song's row lock only when the result differed. Under READ COMMITTED two transactions on two versions of one song did not see each other, and a recompute that found "nothing changes" never waited, so the flags stayed stale (the reviewer's three interleavings). The function is plpgsql now: it locks the song row first and recomputes in the next statement, which sees the other transaction's committed versions. `FOR NO KEY UPDATE` does not conflict with the `FOR KEY SHARE` lock of the version's foreign key. The new scenarios run A's write, start B's before A commits, commit A, then B; they failed before the fix with exactly the reviewer's stored values.

The song-flag rule held the whitespace class as raw characters (U+2028, U+FEFF, ...). A contract over every migration and `db-schema.sql` now rejects raw invisible or format characters, and the class is written with regex `\u` escapes again, as in the Nov 6 migration. The parity test's own samples use escapes too.

Database checks ran on a throwaway Postgres container (migrations and seeds applied), not on the shared local stack: pgTAP 304/304, `test:bdd:seed` 357 passed / 13 pending / 6 failed (the 6 need the local REST API), `db-schema.sql` applies on an empty database.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Domain integrity / Song flags (Story 7.1.1, #551)**: review fixes of PR #792 (concurrency lock, escapes contract, parity helper, helper grants, docs). (estimate) | 1.5 |
