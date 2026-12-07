# #799: the last three pending song scenarios

## Tasks

- [x] Category and tag filter scenario reworded to one category and run against the song filter
- [x] Ordering scenario reworded to the whole list, newest first, and run against the server page and the browser refresh
- [x] Red → green: a bar is neither a chord nor a word, in the app
- [x] Red → green: the same rule in the database, with a recompute of the stored song flags
- [x] Red → green: strict mode for the Cucumber profiles with nothing pending
- [ ] CI green, owner review and merge (after the two scenario PRs this branch is stacked on)

## Walkthrough

Two scenarios described what the app does not do (a filter on two categories, pages of 20), so their wording changed. The third showed a real fault: `|` counted as a chord, so a lone bar or a bar around a word was merged into the lyrics as chords. Bars are now left out, like words in parentheses. A line can only stop being a chord line by this, never start: a line whose other tokens are only half chords (`| C | % |`, `| C | N.C. |`) now stays as written and is not transposed. The unit pending baseline is 0. `ci` is the one profile that stays non-strict, because it holds specs of work that is not built.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Chore (#799)**: last pending song scenarios, bar-line rule, strict profiles. (estimate) | 1.5 |
