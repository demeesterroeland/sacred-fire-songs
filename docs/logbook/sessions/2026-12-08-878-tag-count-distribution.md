# Issue #878: tag counts use the natural logarithm

## Tasks

- [x] `@seed` check: about 38% of the generated songs with tags carry exactly 3 (red)
- [x] `ln()` instead of `log()` in the random seeder, snapshot regenerated (green)
- [x] New pinned random seeds for the 80-song examples (review finding)
- [ ] CI and full browser run green, review, owner merge

## Walkthrough

The seeder draws the number of tags per song with the Box-Muller formula, which needs the natural logarithm. `log()` in Postgres is base 10, so the counts spread too little: 53% and 55% of the songs with tags had exactly 3 in the two large samples. With `ln()` that is about 38%, as a normal distribution around 3 should give.

The check runs on 1000 songs from two fixed random seeds. `supabase/seeds/03_songs_random_generated.sql` was regenerated on a throwaway stack, so all its random songs are new. The generated header now names the right path of `song.feature`.

The new tag counts shift the random draws, so the five pinned seeds of the 80-song examples no longer missed the shape they were picked for. They are replaced. Checked by removing each forced value from the seeder in turn: every removal makes an example fail.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-08 | **Fix/Test (#878)**: tag distribution check, seeder fix and new snapshot. (estimate) | 0.5 |
