# Bug #791: malformed changelog fragments block npm run docs:release

## Tasks

- [x] Red → green: contract test that every committed changelog and story fragment parses; rewrite seven fragments (#726, #729, #730) to the front matter format
- [x] Red → green: `npm run docs:release` validates the changelog fragments before the story step writes
- [x] Note the check in the development workflow guide (§7) with a changelog fragment
- [ ] CI green and merge

## Walkthrough

Seven fragments used `file:` / `date:` / `description:` lines without the `---` block, so `parseChangelogFragment` rejected them and `npm run docs:release` stopped. Nothing caught them on their own PRs.

`testing/contracts/vitest/docs/committedFragments.test.ts` now parses every committed fragment, so the `unit` job fails on the PR that adds a malformed one. `docs:release` starts with `release-changelogs.mjs --dry-run`; before, `release-stories.mjs` had already written the story rows and bullets when the changelog step failed. A throw-away repository test in `parallelBranches.test.ts` covers that order.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Bug / Docs (#791)**: fragment contract test, seven fragment fixes, release order. (estimate) | 0.5 |
