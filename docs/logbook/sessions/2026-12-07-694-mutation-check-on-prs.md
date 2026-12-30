# Story 9.1.12, #694: mutation check on the changed lines of a pull request

## Tasks

- [x] Pure logic and CLI (`scripts/cicd/lib/mutationChanged.mjs`), red → green per behaviour
- [x] Warning-only workflow `mutation-pr.yml` and `npm run test:mutation:changed`
- [x] Proven locally with real Stryker runs on an unpushed scratch branch
- [x] Docs and changelog fragments
- [ ] CI green, owner review and merge

## Walkthrough

A pull request into `develop` now gets a short Stryker run on only the lines it adds or changes, in the scope of `stryker.config.json`, and lists the mutants no test caught. It warns and never fails on survivors; it fails only when there is no result. The nightly full run is unchanged.

Decisions: no `paths` filter (it would be a second copy of the scope), a git-only plan step instead; the PR head is checked out, so line numbers match the diff; the run uses a generated config (no comma-separated command line for file names) with the break value off.

Found with the pinned Stryker 10.1.1: ranges are `path:first-last`, 1-based, and a mutant needs the replaced code fully inside a range; a PR whose files no test imports made the initial run fail ("No tests were executed"), so the script runs again with the tests of the files `mutate` names.

Proven locally: a weak test left 4 of 13 mutants of the changed lines uncaught, all on the changed lines; a good test caught 13 of 13 (about 15 seconds each). 149 lines with 214 mutants: 2 minutes 16 seconds with two workers. A failing test gave exit code 1 and "no result". On GitHub this branch itself changes nothing in scope, so only the "nothing to mutate" path runs there.

Review: a branch from before this check is skipped instead of failing on the missing script, the job no longer touches the npm cache when it installs nothing, a git setting of a developer cannot join hunks, and four safeguards that could be removed without a failing test now have one.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Chore/CI (Story 9.1.12, #694)**: mutation check on the changed lines of pull requests: script, workflow, tests, local proof, docs. (estimate) | 2.0 |
