# Chore 9.1.12, #694: unit tests for the mutation gaps that matter

## Tasks

- [x] Tests for `lib/songs/filterConfig.ts`, `lib/songs/linkSuggestion.ts`, `lib/chordProParsing.ts` and `lib/chordUtils.ts`
- [x] One-file mutation runs after the tests
- [x] Full mutation run on GitHub (86.40%) and break value raised from 80 to 86
- [ ] Owner review and merge; owner decides on the suspected bugs

## Walkthrough

The nightly mutation run left 683 mutants uncaught; four files held the most. The new tests state intended behaviour, taken from the BDD features, the code comments, the callers and the database rule: what each song list filter shows, the "declined before" and "also suggested" hints of link suggestions, which lines count as chords, how chords written above the words are merged, and the sections, comments and repeat counts of the reader. No production code changed.

The full run on GitHub (run 47809575634) measured **86.40%**, up from 81.05% (683 uncaught mutants before, 490 after). The break value went from 80 to 86, which leaves 0.4 points (about 14 mutants) of margin; GitHub runs so far differed by only a few timeouts.

Left untested on purpose: facet counting in the filter config (no screen reads it), guards and branches that cannot be reached or change nothing, the unused list of suggestion statuses, log text and the exact chord length limit. Behaviour that looks wrong was not written into a test; it is listed in the pull request for the owner.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Chore/Testing (#694)**: unit tests for the mutation gaps and the new ratchet. (estimate) | 1.5 |
