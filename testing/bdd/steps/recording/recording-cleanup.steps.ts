// Story 7.1.14 (#753) @seed: which audio files count as left behind. The check runs as the server (service_role).
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { profileIdByEmail, queryAsServiceRole, seedDb } from '../../support/db';

interface Check { files: string[]; file_count: number; bytes: number; recordings_without_file: number }
interface State { song: string; recordings: string[]; paths: string[]; before: Check }
const states = new WeakMap<object, State>();
const get = (world: object): State => states.get(world)!;

async function check(): Promise<Check> {
  const rows = await queryAsServiceRole<{ result: Check }>('SELECT public.fn_check_recording_files(100000) AS result');
  return rows[0].result;
}

const found = async (world: object) => {
  const { files } = await check();
  return get(world).paths.filter((path) => files.includes(path));
};

async function addFile(bucket: string, path: string, age: string) {
  const db = await seedDb();
  await db.query(
    `INSERT INTO storage.objects (bucket_id, name, metadata, created_at, updated_at)
     VALUES ($1, $2, '{"size": 1000}', now() - $3::interval, now() - $3::interval)`,
    [bucket, path, age],
  );
}

Given('a song with two recordings and their audio files from last week', async function (this: object) {
  const db = await seedDb();
  const owner = await profileIdByEmail('member@sfs.example');
  const song = await db.query<{ id: string }>(
    `INSERT INTO public.compositions (title, original_author, owner_id, is_public) VALUES ($1, 'Seed', $2, true) RETURNING id`,
    [`recording-cleanup ${randomUUID()}`, owner],
  );
  const version = await db.query<{ id: string }>(
    `INSERT INTO public.song_versions (composition_id, version_name, content_chordpro, contributor_id)
     VALUES ($1, 'v', '{title: t}', $2) RETURNING id`,
    [song.rows[0].id, owner],
  );
  const recordings = [randomUUID(), randomUUID()];
  const paths = recordings.map((id) => `${owner}/${version.rows[0].id}/${id}.webm`);
  for (const [i, id] of recordings.entries()) {
    await db.query(
      `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, created_at)
       VALUES ($1, $2, $3, 'Take', $4, now() - interval '7 days')`,
      [id, owner, version.rows[0].id, paths[i]],
    );
    await addFile('rehearsals', paths[i], '7 days');
  }
  states.set(this, { song: song.rows[0].id, recordings, paths, before: await check() });
});

async function looseFile(world: object, bucket: string, age: string) {
  const path = `${await profileIdByEmail('member@sfs.example')}/${randomUUID()}.webm`;
  await addFile(bucket, path, age);
  states.set(world, { song: '', recordings: [], paths: [path], before: await check() });
}

Given('an audio file without a recording, uploaded an hour ago', async function (this: object) {
  await looseFile(this, 'rehearsals', '1 hour');
});

Given('a profile picture from last week', async function (this: object) {
  await looseFile(this, 'avatars', '7 days');
});

When('that song is deleted', async function (this: object) {
  const db = await seedDb();
  await db.query('DELETE FROM public.compositions WHERE id = $1', [get(this).song]);
});

When('one of the audio files disappears', async function (this: object) {
  const db = await seedDb();
  // The storage service protects its table against a direct delete; this stands for a file that got lost.
  await db.query(`SELECT set_config('storage.allow_delete_query', 'true', true)`);
  await db.query(`DELETE FROM storage.objects WHERE bucket_id = 'rehearsals' AND name = $1`, [get(this).paths[0]]);
});

Then(/^the clean-up (?:finds none of these files|does not find that file)$/, async function (this: object) {
  assert.deepEqual(await found(this), []);
});

Then('the clean-up finds both files', async function (this: object) {
  const { paths, before } = get(this);
  assert.deepEqual(await found(this), paths);
  const now = await check();
  assert.equal(now.file_count - before.file_count, 2);
  assert.equal(now.bytes - before.bytes, 2000);
});

Then('the clean-up counts one more recording without audio', async function (this: object) {
  assert.equal((await check()).recordings_without_file - get(this).before.recordings_without_file, 1);
});

Then('both recordings are still there', async function (this: object) {
  const db = await seedDb();
  const { rowCount } = await db.query('SELECT 1 FROM public.user_recordings WHERE id = ANY($1)', [get(this).recordings]);
  assert.equal(rowCount, 2);
});
