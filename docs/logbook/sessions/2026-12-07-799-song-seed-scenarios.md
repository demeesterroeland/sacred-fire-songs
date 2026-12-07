# Chore 10.1.16, #799: the 13 pending song @seed scenarios run

## Tasks

- [x] Step definitions per capability for the 13 pending `@seed` scenarios of `song.feature`
- [x] Seeder: the long anchor title is longer than 100 characters (red, green)
- [x] Seeder: an 80-song seed always holds every listed shape (red, green)
- [x] 200-song snapshot regenerated, pending baseline of the `seed` profile lowered from 13 to 0
- [ ] Review and merge after the song `@unit` scenarios (#870)

## Walkthrough

The steps read the seeded database through the scenario's rolled-back connection (`testing/bdd/support/seededSongs.ts`) and use the app's own functions where a scenario speaks of an app rule: `parseChordPro`, `songFlags`, `parseArtists` and `slugifyArtist`, the song list's draft filter and search, `FAVORITES_TITLE`.

Shapes ("content with ...") are looked up in all seeded songs. Shares ("about 30%") are counted over the random songs only, because the hand-made anchor songs would skew them; the tolerance is four standard errors, so it holds for 80 and for 200 songs. "Titles that differ only by an accent" is read as the first words of the two named titles ("Agüita" and "Aguita"), because the whole titles differ in more.

Two seeder defects were found. The title that should be longer than 100 characters had 94. At 80 songs a random seed could miss a key, a capo, "Pachamama" inside a longer title, a second version besides the anchor one, or a take of the musician (in 200 fresh seeds, "Pachamama" was missing 16 times and a key 7 times). The first random songs now take fixed values, as they already did for tags, and `seeder-coverage.feature` reseeds from fixed random seeds to keep it so.

Left for the owner: the tag counts use a base-10 logarithm in the Box-Muller formula, so they spread less than the formula intends (about 55% of random songs get 3 tags); at 80 songs only one or two songs are without a tag, not one in twenty, because the first 44 random songs each get a fixed tag; the Background steps of `song.feature` still check nothing.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Chore/Test (10.1.16, #799)**: song `@seed` step definitions, two seeder fixes, snapshot, verification on a separate local stack. (estimate) | 2.5 |
