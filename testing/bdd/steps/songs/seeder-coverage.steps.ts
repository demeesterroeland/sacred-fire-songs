// Chore 10.1.16 (#799) — testing/bdd/features/songs/seeder-coverage.feature
import { Given } from '@cucumber/cucumber';
import { seedRandomData } from '../../../../scripts/db/random-seeder.mjs';
import { assertLocalDatabase, seedDb } from '../../support/db';

// Everything happens in the scenario's own transaction, which is rolled back: the seeded database stays as it was.
Given('the songs are seeded again with {int} songs from random seed {float}', async function (count: number, seed: number) {
  assertLocalDatabase();
  const db = await seedDb();
  await db.query(`
    DELETE FROM public.song_views;
    DELETE FROM public.user_recordings;
    DELETE FROM public.playlist_items;
    DELETE FROM public.playlists;
    DELETE FROM public.compositions;
  `);
  await db.query('SELECT setseed($1)', [seed]);
  await seedRandomData(db, count);
});
