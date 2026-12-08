# Chore 10.1.16, #799: the pending @unit scenarios of song.feature

## Tasks

- [x] Make 35 of the 38 pending `@unit` scenarios of `testing/bdd/features/songs/song.feature` executable
- [x] Lower `testing/bdd/pending-baseline.json` from 47 to 12 unit scenarios
- [ ] Owner decides the three scenarios that stay pending
- [x] Independent review; findings fixed
- [ ] Merge

## Walkthrough

The steps call the app code (ChordPro parser, composition mapping, artist helpers and index, the song list's filter engine, playlist schemas, smart playlist and favorites lookups). They live in one step file per capability in `testing/bdd/steps/songs/`; the replaced stubs left `smoke.steps.ts`. App behaviour did not change; the query for a member's favorites, which existed twice, is now one function (`fetchFavoriteSongIds`). For each group the app code was broken locally to see the scenarios fail.

Wording changes in the feature: the English chords-above-lyrics scenario names the page marker "Page 1/3", as its fixture has it, and the search scenario now also searches the author, lyrics, category and parent category that its name lists. After the review: the guest half of the favorites scenario is gone, because guests have no favorites (the heart opens the sign-in gate) and no screen uses `useGuestFavorites`; the playlist validation scenario says that the input is checked, not saved, and a unit test shows that the actions refuse it; the parsing scenarios also check the curly apostrophe, the final stanza and the subtitle.

Three scenarios stay pending because the app does something else and the owner has to say which is meant:

- Category filter: the scenario filters by two parent categories, the filter holds one.
- Chord line: the scenario says the `|` character is ignored; the app and the database rule count it as a chord, so `G | word` is a chord line.
- Default ordering and pagination: the scenario says pages of 20; since the in-memory search the song list is read whole, in keyset pages of 1000. `fetchSongsPageServer` still pages by 20 and has no caller.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Chore/Testing (10.1.16, #799)**: executable steps for 35 song scenarios, triage of three. (estimate) | 2.0 |
