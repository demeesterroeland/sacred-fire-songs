import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { profileIdByEmail, seedDb } from '../../support/db';

// Story 3.6.8 (#675): @seed steps. Bart is the seeded member who owns the recordings; Ana is a new account.

const OWNER_EMAIL = 'member@sfs.example';

interface LinkState {
  recordingIds: string[];
  anaId?: string;
}

const state = new WeakMap<object, LinkState>();
function getState(world: object): LinkState {
  if (!state.has(world)) state.set(world, { recordingIds: [] });
  return state.get(world)!;
}

async function anySongVersionId(): Promise<string> {
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>('SELECT id FROM public.song_versions ORDER BY id LIMIT 1');
  if (!rows[0]) throw new Error('No seeded song version. Run: npx supabase db reset');
  return rows[0].id;
}

async function addRecording(ownerId: string, singerName: string | null, singerEmail: string | null): Promise<string> {
  const db = await seedDb();
  const id = randomUUID();
  await db.query(
    `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_name, singer_email)
     VALUES ($1, $2, $3, 'Take', $4, $5, $6)`,
    [id, ownerId, await anySongVersionId(), `${ownerId}/bdd-${id}.webm`, singerName, singerEmail],
  );
  return id;
}

Given('Bart credited {string} with the e-mail {string} on {int} recordings', async function (
  this: object, name: string, email: string, count: number,
) {
  const owner = await profileIdByEmail(OWNER_EMAIL);
  for (let i = 0; i < count; i++) getState(this).recordingIds.push(await addRecording(owner, name, email));
});

/** Inserts an auth user the way the auth server does: confirmed or not. */
async function createAuthUser(email: string, confirmed: boolean): Promise<string> {
  const db = await seedDb();
  const id = randomUUID();
  await db.query(
    `INSERT INTO auth.users (id, instance_id, aud, role, email, email_confirmed_at, created_at, updated_at)
     VALUES ($1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', $2, $3, now(), now())`,
    [id, email, confirmed ? new Date().toISOString() : null],
  );
  return id;
}

When('Ana signs up with {string} and confirms her e-mail', async function (this: object, email: string) {
  const s = getState(this);
  s.anaId = await createAuthUser(email, false);
  const db = await seedDb();
  await db.query('UPDATE auth.users SET email_confirmed_at = now() WHERE id = $1', [s.anaId]);
});

async function readRecordings(ids: string[]) {
  const db = await seedDb();
  const { rows } = await db.query<{
    id: string;
    singer_profile_id: string | null;
    singer_name: string | null;
    singer_email: string | null;
  }>('SELECT id, singer_profile_id, singer_name, singer_email FROM public.user_recordings WHERE id = ANY($1)', [ids]);
  return rows;
}

Then("both recordings show Ana's profile as the singer", async function (this: object) {
  const s = getState(this);
  const rows = await readRecordings(s.recordingIds);
  assert.equal(rows.length, 2);
  for (const row of rows) assert.equal(row.singer_profile_id, s.anaId);
});

Then('the stored singer e-mail is removed from those recordings', async function (this: object) {
  for (const row of await readRecordings(getState(this).recordingIds)) assert.equal(row.singer_email, null);
});

Then('the credited name {string} is kept on those recordings', async function (this: object, name: string) {
  for (const row of await readRecordings(getState(this).recordingIds)) assert.equal(row.singer_name, name);
});
