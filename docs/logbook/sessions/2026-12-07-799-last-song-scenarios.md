# #799: the last three pending song scenarios

## Tasks

- [x] Category and tag filter scenario reworded to one category and run against the song filter
- [x] Ordering scenario reworded to the whole list, newest first, and run against the server page and the browser refresh
- [x] Red → green: a bar is neither a chord nor a word, in the app
- [x] Red → green: the same rule in the database, with a recompute of the stored song flags
- [x] Red → green: strict mode for the Cucumber profiles with nothing pending
- [x] Review: repeat bars, `%`, `N.C.` and `/` are not counted either
- [ ] CI green, owner review and merge

## Walkthrough

Two scenarios described what the app does not do (a filter on two categories, pages of 20), so their wording changed. The third showed a real fault: `|` counted as a chord, so a lone bar or a bar around a word was merged into the lyrics as chords. Bars are now left out, like words in parentheses. The review found that this alone would turn real bar charts (`|: C | G :|`, `| C | % |`, `| C | N.C. |`) into text that is not transposed, so repeat bars, `%`, `N.C.` and a beat `/` are left out too. A bar chart of which at most half of the chords are written in a way the line rule knows (`| Bm7b5 | E7 |`) was a chord line only because of its bars, and is now text. The unit pending baseline is 0. `ci` is the one profile that stays non-strict, because it holds specs of work that is not built.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Chore (#799)**: last pending song scenarios, bar-line rule, strict profiles. (estimate) | 1.5 |
