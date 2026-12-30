// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// @seed: the private rehearsal recordings of the seeded songs.
import { Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { seedDb } from '../../support/db';
import { ACCOUNTS, assertAbout, generatedSongs } from '../../support/seededSongs';

interface TakeRow {
  id: string;
  user_id: string;
  email: string;
  song_id: string;
  song_version_id: string;
  storage_path: string;
  position: number | null;
  file_size_bytes: string | null;
  duration_seconds: number | null;
}

async function takes(): Promise<TakeRow[]> {
  const db = await seedDb();
  const { rows } = await db.query<TakeRow>(
    `SELECT r.id, r.user_id, p.email, v.composition_id AS song_id, r.song_version_id, r.storage_path,
            r.position, r.file_size_bytes, r.duration_seconds
     FROM public.user_recordings r
     JOIN public.profiles p ON p.id = r.user_id
     JOIN public.song_versions v ON v.id = r.song_version_id`
  );
  assert.ok(rows.length > 0, 'no seeded recordings');
  return rows;
}

Then(
  'about half of the randomly generated songs have {int} to {int} takes, about {int}% have exactly one and about {int}% have none',
  async function (fewest: number, most: number, onePercent: number, nonePercent: number) {
    const perSong = new Map<string, number>();
    for (const take of await takes()) perSong.set(take.song_id, (perSong.get(take.song_id) ?? 0) + 1);

    const counts = (await generatedSongs()).map((s) => perSong.get(s.id) ?? 0);
    const songsWith = (test: (n: number) => boolean) => counts.filter(test).length;
    assertAbout(songsWith((n) => n >= fewest && n <= most), counts.length, 0.5, `${fewest} to ${most} takes`);
    assertAbout(songsWith((n) => n === 1), counts.length, onePercent / 100, 'exactly one take');
    assertAbout(songsWith((n) => n === 0), counts.length, nonePercent / 100, 'no take');
    assert.equal(songsWith((n) => n > most), 0, `generated songs with more than ${most} takes`);
  }
);

Then('recordings exist for the member, the admin, the musician and the gatekeeper', async function () {
  const owners = new Set((await takes()).map((t) => t.email));
  for (const role of ['member', 'admin', 'musician', 'gatekeeper'] as const) {
    assert.ok(owners.has(ACCOUNTS[role]), `the ${role} has no recording`);
  }
});

Then('storage paths follow {string} with both extensions present', async function (pattern: string) {
  assert.equal(pattern, '<user id>/<version id>/<recording id>.<webm|wav>');
  const extensions = new Set<string>();
  for (const take of await takes()) {
    const stem = `${take.user_id}/${take.song_version_id}/${take.id}.`;
    assert.ok(take.storage_path.startsWith(stem), `storage path of recording ${take.id}: ${take.storage_path}`);
    extensions.add(take.storage_path.slice(stem.length));
  }
  assert.deepEqual([...extensions].sort(), ['wav', 'webm']);
});

Then('every recording has a position, a file size in bytes and a duration in seconds', async function () {
  for (const take of await takes()) {
    assert.ok((take.position ?? 0) > 0, `recording ${take.id} has no position`);
    assert.ok(Number(take.file_size_bytes) > 0, `recording ${take.id} has no file size`);
    assert.ok((take.duration_seconds ?? 0) > 0, `recording ${take.id} has no duration`);
  }
});
