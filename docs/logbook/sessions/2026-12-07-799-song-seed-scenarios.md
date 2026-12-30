# Chore 10.1.16, #799: the 13 pending song @seed scenarios run

## Tasks

- [x] Step definitions per capability for the 13 pending `@seed` scenarios of `song.feature`
- [x] Seeder: the long anchor title is longer than 100 characters (red, green)
- [x] Seeder: an 80-song seed always holds every listed shape (red, green)
- [x] 200-song snapshot regenerated, pending baseline of the `seed` profile lowered from 13 to 0
- [x] Review findings fixed: shares checked on 1000 songs, exact artist links and playlist sizes, local database only
- [ ] Merge after the song `@unit` scenarios (#870)

## Walkthrough

The steps read the seeded database through the scenario's rolled-back connection (`testing/bdd/support/seededSongs.ts`) and use the app's own functions where a scenario speaks of an app rule: `parseChordPro`, `songFlags`, `parseArtists` and `slugifyArtist`, the song list's draft filter and search, `FAVORITES_TITLE`.

Shapes ("content with ...") are looked up in all seeded songs. Shares ("about 30%") are counted over the random songs only, because the hand-made anchor songs would skew them; the tolerance is four standard errors, so it holds for 80 and for 200 songs. The scenario texts now say what is checked: "randomly generated songs" for the shares, and "titles whose first words differ only by an accent" for "Agüita" and "Aguita".

After the review: at 80 or 200 songs that tolerance cannot tell 5% drafts from 15%, so `seeder-coverage.feature` also reseeds 1000 songs and checks the shares and the spread of the tag counts there. A song is linked to exactly its own artists, the two tagged playlists have the size the seeder gives them, and reseeding is refused when `DATABASE_URL` is not a local database. Each new check was seen to fail on a seeder or database broken on purpose.

Two seeder defects were found. The title that should be longer than 100 characters had 94. At 80 songs a random seed could miss a key, a capo, "Pachamama" inside a longer title, a second version besides the anchor one, or a take of the musician (in 200 fresh seeds, "Pachamama" was missing 16 times and a key 7 times). The first random songs now take fixed values, as they already did for tags, and `seeder-coverage.feature` reseeds from fixed random seeds to keep it so.

Left for the owner: the tag counts use a base-10 logarithm in the Box-Muller formula, so they spread less than the formula intends (about 55% of random songs get 3 tags); the Background steps of `song.feature` still check nothing.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Chore/Test (10.1.16, #799)**: song `@seed` step definitions, two seeder fixes, snapshot, verification on a separate local stack. (estimate) | 2.5 |
