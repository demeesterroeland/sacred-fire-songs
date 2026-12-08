# Issue #898: smoke tests work without a database connection again

## Tasks

- [x] Pull request job runs the desktop smoke tests without a database, mobile apart, report holds both (contract red, then green)
- [x] Browser-only smoke tests for recording a take, playback across a drawer toggle and the guest song list (contract red, then green)
- [x] The versions that check the database keep their scenario links and run in the full suite only
- [x] Review findings: the recording smoke tests wait until their take is deleted, the download has content, the contract pins the exact commands
- [x] Removed the playback test that only ran by hand against one environment (owner decision); the playback smoke test replaces it
- [x] `TESTING.md`, test rules, design document and changelog fragment
- [ ] Pull request job and full browser run green, owner review and merge

## Walkthrough

Since #890 three smoke tests opened a database connection, so they failed on a deployed site, where the runner reaches only the website. Each of the three is now two tests: a shallow browser-only `@smoke` test, and the earlier strict one without `@smoke`.

The new recording tests sign in as the musician and use the last song of the list. The strict recording test moves the takes of the first song aside while it runs, and other specs count the takes of the member. Each new test deletes only the take it named, also after a failure.

Job `e2e` now seeds the data in its own step and runs Playwright twice. The desktop run has `DATABASE_URL` on a closed port; the mobile run keeps the database for the phone-only accessibility audit. The app is built once per run, which costs about half a minute (estimate).

The guard covers the database connection only. It does not notice a smoke test that uses the mail catcher or calls the Supabase API itself, or one that swallows a database error (the clean-up of `PLAYLIST-01` does, on purpose).

No Playwright test was run locally; CI is the proof.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **Fix/Test (#898)**: smoke tests without a database, pull request guard, contract and docs. (estimate) | 1.5 |
