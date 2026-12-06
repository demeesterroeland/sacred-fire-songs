# Chore 9.1.12, #694: mutation testing with Stryker (nightly, scoped)

## Tasks

- [x] Red → green: Stryker packages (one exact version), `npm run test:mutation`, `stryker.config.json`, Dependabot group, ignores for git and lint
- [x] Red → green: nightly `mutation.yml` (schedule + manual, read-only, no secret, pinned actions, report artifact), not a required check
- [x] Red → green: unit tests only in the sandbox, no `@ts-nocheck` (the first dry run failed on a contract test)
- [x] Red → green: score ratchet `thresholds.break` 80, baseline 80.99%
- [x] Red → green: `package-lock.json` (now over 500 KiB) is not a "large binary" for the layout contract
- [x] Design §6.6, development workflow §3, `testing/README.md`, changelog fragments
- [ ] First nightly run on `develop`, owner review and merge
- [ ] Strengthen the weakest files (below), later PRs

## Walkthrough

`@stryker-mutator/vitest-runner` 10.1.1 supports Vitest 5 and the `projects` setup (it has a Vitest 5 code path); both Stryker packages are pinned to the same version, the runner peers on the exact core, and one Dependabot group moves them together.

Scope: `lib/chordUtils.ts`, `lib/chordProParsing.ts`, `lib/songs/**`, `lib/i18n/**`, minus `songs/serverQueries.ts`, `songs/fetchSong.ts` and `i18n/server.ts` (they only wrap I/O). Only the `unit` project runs: the contract tests read workflows and sources, and Stryker rewrites sources in its sandbox.

Measured on Dec 6, 2026, three workers on a shared workstation: **81.21%** over 3,518 mutants (2,837 killed, 20 timeouts, 531 survived, 130 without coverage) in 95 minutes; the dry run alone takes 4 minutes (2,312 tests). About 80% of the time goes to 288 static mutants (module-level constants) that each rerun the whole suite; `ignoreStatic` would cut the run to roughly 25 minutes but skips regexes and tables, so it is not set. After the review `songs/queries.ts` is in the scope too, because it also maps, de-duplicates and pages: 81 mutants, 71.60%, so the total is **80.99%** over 3,599 mutants (calculated from the two runs). The property tests (#695) take 0.4 s per file: `FC_NUM_RUNS` is not limited. Break value 80, checked once with a throw-away config (`break` 99 on one file: exit code 1).

Lowest files: `filterConfig.ts` 45%, `browseCounts.ts` 60%, `artistIndex.ts` 62%, `artistUtils.ts` 66%, `songDraft.ts` 68%, `chordUtils.ts` 77% (66 survivors, e.g. the `CHORD_LIKE` slash-bass regex alternatives), `versionLabels.ts` 77%. Not triaged one by one; no app bug was identified in this session.

Limits: CI time is not measured yet (job timeout 240 minutes, three workers on a 4-vCPU runner); no first nightly run exists until the workflow is on `develop`.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore 9.1.12 (#694)**: Stryker setup, nightly workflow, baseline run, ratchet, docs. (estimate; the 95-minute run was unattended) | 1.5 |
