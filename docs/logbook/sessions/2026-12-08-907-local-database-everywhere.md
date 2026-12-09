# Issue #907: scripts and tests only open a local database

## Tasks

- [x] Shared helper `localClient` / `localPool` that refuses a host that is not on this machine (red, then green)
- [x] The clean-up after a browser run warns and skips such a database (red, then green)
- [x] The Playwright config compares the host name of the Supabase URL exactly (red, then green)
- [x] The screenshot scripts keep working in a checkout without packages (red, then green)
- [x] All scripts, fixtures, specs, steps and the one Vitest test use the helper; contract that names any other file that loads the `pg` driver (red, then green)
- [x] `TESTING.md`, test rules, design document and changelog fragment
- [ ] CI and full browser run green, owner review and merge

## Walkthrough

`scripts/db/lib/localDatabase.mjs` already held the check for the test setup (#877). It now also makes the clients and pools, so the check cannot be forgotten. It checks the same settings that the client gets, so a host in a parameter, an option or `PGHOST` counts too. The check runs when a client is made, not when a file is loaded: smoke tests against a deployed site load every spec without a database.

The contract looks for loading the `pg` driver rather than for `new Client(`, because a renamed or destructured constructor would slip past a text search. It reads the syntax, so comments and strings do not count. Its only exception is the helper.

The helper cannot use `import.meta`: Playwright loads it as CommonJS. So the screenshot scripts, which can borrow the packages of another checkout with `PLAYWRIGHT_FROM`, take the helper from that checkout when their own has none. A first test for this was replaced on the branch.

A `flagsMigration` run with a remote `DATABASE_URL` now fails instead of connecting; without a running local stack it still skips.

No Playwright test was run locally and no test wrote to a database; CI is the proof for the database suites.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **Fix/Test (#907)**: shared local-only database helper, conversion of scripts and tests, contract and docs. (estimate) | 1.5 |
