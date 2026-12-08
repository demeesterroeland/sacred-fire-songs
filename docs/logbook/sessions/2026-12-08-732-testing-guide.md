# Chore 10.1.12, #732: one testing guide that matches the repo

## Tasks

- [x] Contract: every folder, file, npm script and CI job that the guide names exists (red, then green)
- [x] Contract: no other markdown file describes the test folder layout in full (red, then green)
- [x] `TESTING.md` plus `testing/test-rules.md`; duplicates and the hand-kept E2E matrix deleted
- [x] References, `AGENTS.md`, design document §6.6 and its changelog fragment
- [ ] CI green, owner read-through and merge

## Walkthrough

`TESTING.md` at the root says where each kind of test goes, how to run it and which CI job runs it. The long rules (assertions that must be able to fail, the pending-scenario ratchet, `@e2e` traceability, property and mutation tests) are in `testing/test-rules.md`. Every statement was checked against the configs, workflows and folder tree.

The E2E matrix was not generated and no longer maintained: most spec files it named did not exist and it said no E2E specs existed. The `@e2e` traceability contract now does that job, so the matrix is gone. Its two pending changelog fragments went with it, because `npm run docs:release` stops on a fragment whose target file is missing (checked in a throwaway worktree: the release passes now and fails with such a fragment).

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **Chore/Test (10.1.12, #732)**: one testing guide with contract tests, duplicate docs removed. (estimate) | 1.5 |
