# Follow-up of #791: a dry run of npm run docs:release that writes nothing

## Tasks

- [x] Red → green: `npm run docs:release -- --dry-run` previews every step and writes nothing
- [x] Red → green: the same without the `--`
- [x] Red → green: an unknown option is refused before anything is written
- [x] Red → green (review): an invalid session file stops a real release before anything is written
- [x] Workflow guide, design document, scripts README and changelog fragments

## Walkthrough

`docs:release` was a chain of four commands in `package.json`. npm appends the options after `--` to the end of that line, so `--dry-run` reached only `build-logbook.mjs`, which refused it, after the story and changelog fragments had already been released and deleted.

The chain is now one script, `scripts/docs/release.mjs`. It passes `--dry-run` to every step; `release-stories.mjs` and `build-logbook.mjs` learned the option. `npm run docs:release --dry-run` without the `--` also released for real, because npm keeps the option and still runs the script; the script reads it from `npm_config_dry_run`. The order of a real release is unchanged.

The review found that an invalid session file stopped a real release only after the fragments were gone (older than this change). The check before the first write now covers all three steps. An unknown option without the `--`, such as a typo of `--dry-run`, cannot be refused: npm keeps it and the script never sees it as an option.

`testing/contracts/vitest/docs/releaseCli.test.ts` runs the real npm script in a throw-away folder and compares every file under `docs/` before and after.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Bug / Docs (#791)**: one release script with a real dry run. (estimate) | 0.5 |
