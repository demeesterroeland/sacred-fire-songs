# Issue #903: the last test files named after behaviour, references to test files checked

## Tasks

- [x] The layout contracts refuse a feature, step, browser or unit test file named after a release or review round (contract red, then green)
- [x] The seven round-named files split by product area; test and scenario counts unchanged
- [x] A contract test fails on a reference to a test file that does not exist (contract red, then green)
- [x] Comments, scripts, feature files and current documents name test files that exist
- [x] `TESTING.md`, design document and changelog fragments
- [ ] Pull request checks and full browser run green, owner review and merge

## Walkthrough

The two round feature files with their steps, the round browser spec and the two round unit files are now small files per behaviour, or additions to a file that already tested the same thing. Scenario names, step texts, `@scenario` links and test bodies are unchanged. The browser specs that need the song with two versions share it through `testing/e2e/fixtures/versionedSong.ts`; each of them seeds it, which is harmless to repeat. The `@validation-N` tags are gone: no profile, script or hook selected them.

`testing/contracts/vitest/layout/testReferences.test.ts` reads every tracked text file. History (logbook, plans, research, ADRs, changelogs, applied migrations) is left out. Names that are made up on purpose are listed per file with a reason, and an entry that is no longer needed fails.

The check reads file names with a test extension, and any file under a test folder. It does not check folders or globs; the stale ones found by hand are corrected too.

No Playwright or `@seed` test was run locally; CI and the full browser run are the proof.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **Chore (#903)**: behaviour names for the round-named test files, reference contract, corrected references and docs. (estimate) | 1.0 |
