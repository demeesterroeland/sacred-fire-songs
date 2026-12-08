# Issue #877: the test database setup refuses a database that is not local

## Tasks

- [x] One shared check for a local database, also for a host hidden in `?host=` (red, then green)
- [x] `setup-test-db.mjs` stops before it connects to another host (red, then green)
- [x] No database derived from a Supabase URL elsewhere; the code for a hosted test project removed (red, then green)
- [x] No clean-up in a database that the setup refused (review finding; red, then green)
- [x] `TESTING.md`, `.env.test.example`, scripts README, design document and changelog fragment
- [ ] CI and full browser run green, review, owner merge

## Walkthrough

`scripts/db/setup-test-db.mjs` empties the database and deletes all accounts before every browser run. It did that to any database the settings named. It now accepts only `127.0.0.1`, `localhost` and `::1`.

A remote test database is no longer used: CI starts its own local stack. So there is no switch to allow one. The earlier exception for `192.168.` addresses is gone too: with such a Supabase URL the script emptied the local database while the app used the other machine. Name a local `DATABASE_URL` in that case.

The check asks `pg` which host it will connect to, because `?host=` in the address wins over the host in front of it. `seed:rename-accounts` and the reseed step of the BDD tests had a check that missed this; they share the new one.

The tests start the real script against a fake server on a random port, in an empty folder, so they cannot reach a real database. The choice of the default database is tested as a function only.

Review found that Playwright runs a `globalTeardown` from its config also after a failed setup, so the clean-up still deleted test rows in the refused database. The setup now returns the clean-up, and Playwright runs that only after a setup that worked.

Limit: every database on this machine is accepted, also a tunnel on `localhost` or a self-hosted copy.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **Fix/Test (#877)**: local database check, setup script, tests and docs. (estimate) | 1.0 |
