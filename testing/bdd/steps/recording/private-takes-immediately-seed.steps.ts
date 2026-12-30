// Story 4.6.11 (#849) @seed: the storage read policy is what a play press asks. Signing a link
// needs read access to the storage.objects row, so that row is what these steps query.
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { profileIdByEmail, queryAsAnon, queryAsUser, seedDb } from '../../support/db';

interface Take { id: string; path: string; owner: string; recipient: string }
const takes = new WeakMap<object, Take>();
const get = (w: object): Take => takes.get(w)!;

const OBJECT = `SELECT name FROM storage.objects WHERE bucket_id = 'rehearsals' AND name = $1`;
const guestReads = async (take: Take) => (await queryAsAnon(OBJECT, [take.path])).length === 1;
const userReads = async (take: Take, user: string) => (await queryAsUser(user, OBJECT, [take.path])).length === 1;

async function addTake(world: object, isPublic: boolean) {
  const db = await seedDb();
  const owner = await profileIdByEmail('member@sfs.example');
  const recipient = await profileIdByEmail('expert@sfs.example');
  const composition = await db.query<{ id: string }>(
    `INSERT INTO public.compositions (title, original_author, owner_id, is_public) VALUES ($1, 'Seed', $2, true) RETURNING id`,
    [`private-takes ${randomUUID()}`, owner],
  );
  const version = await db.query<{ id: string }>(
    `INSERT INTO public.song_versions (composition_id, version_name, content_chordpro, contributor_id)
     VALUES ($1, 'v', '{title: t}', $2) RETURNING id`,
    [composition.rows[0].id, owner],
  );
  const path = `${owner}/${version.rows[0].id}/${randomUUID()}.webm`;
  const take = await db.query<{ id: string }>(
    `INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path, is_public, singer_consent_confirmed)
     VALUES ($1, $2, 'Take', $3, $4, $4) RETURNING id`,
    [owner, version.rows[0].id, path, isPublic],
  );
  await db.query(`INSERT INTO storage.objects (bucket_id, name, owner) VALUES ('rehearsals', $1, $2)`, [path, owner]);
  takes.set(world, { id: take.rows[0].id, path, owner, recipient });
}

Given('a public take with its audio file in storage', async function (this: object) {
  await addTake(this, true);
});

Given('a private take with its audio file in storage, shared with a member', async function (this: object) {
  await addTake(this, false);
  const db = await seedDb();
  await db.query('INSERT INTO public.recording_shares (recording_id, shared_with_user_id) VALUES ($1, $2)', [
    get(this).id,
    get(this).recipient,
  ]);
});

Given('a guest may read that audio file', async function (this: object) {
  assert.equal(await guestReads(get(this)), true);
});

Given('that member may read the audio file', async function (this: object) {
  assert.equal(await userReads(get(this), get(this).recipient), true);
});

When('the owner makes the take private in the database', async function (this: object) {
  const db = await seedDb();
  await db.query('UPDATE public.user_recordings SET is_public = false WHERE id = $1', [get(this).id]);
});

When('the owner withdraws the share', async function (this: object) {
  const db = await seedDb();
  await db.query('DELETE FROM public.recording_shares WHERE recording_id = $1', [get(this).id]);
});

Then('the guest may no longer read the audio file', async function (this: object) {
  assert.equal(await guestReads(get(this)), false);
});

Then('the owner may still read it', async function (this: object) {
  assert.equal(await userReads(get(this), get(this).owner), true);
});

Then('that member may no longer read the audio file', async function (this: object) {
  assert.equal(await userReads(get(this), get(this).recipient), false);
});
