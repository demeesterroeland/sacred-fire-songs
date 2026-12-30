import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { profileIdByEmail, queryAsUser, seedDb } from '../../support/db';

// Story 4.6.12 (#892): @seed steps. The seeded member owns the recording; Carla is a new account. The owner's
// writes run as the authenticated role, so row-level security and the triggers apply as for the app.

const OWNER_EMAIL = 'member@sfs.example';
const OTHER_EMAIL = 'expert@sfs.example';
const CARLA_EMAIL = 'carla@example.org';

interface State {
  recordingId?: string;
  carlaId?: string;
  decision?: string;
}

const state = new WeakMap<object, State>();
function getState(world: object): State {
  if (!state.has(world)) state.set(world, {});
  return state.get(world)!;
}

async function asUser(userId: string, sql: string, params: unknown[]): Promise<void> {
  const db = await seedDb();
  await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: userId, role: 'authenticated' })]);
  await db.query('SET LOCAL ROLE authenticated');
  await db.query(sql, params);
  await db.query('RESET ROLE');
}

const asOwner = async (sql: string, params: unknown[]) => asUser(await profileIdByEmail(OWNER_EMAIL), sql, params);

async function addRecording(world: object, { song = true, published = false } = {}): Promise<void> {
  const db = await seedDb();
  const owner = await profileIdByEmail(OWNER_EMAIL);
  const [composition, version, id] = [randomUUID(), randomUUID(), randomUUID()];
  await db.query('INSERT INTO public.compositions (id, title, owner_id, is_public) VALUES ($1, $2, $3, $4)', [composition, 'Singer Listen Song', owner, song]);
  await db.query(
    `INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
     VALUES ($1, $2, 'Main', '[Am]La', $3)`,
    [version, composition, owner],
  );
  await db.query(
    `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, is_public, singer_consent_confirmed)
     VALUES ($1, $2, $3, 'Take', $4, $5, $5)`,
    [id, owner, version, `${owner}/bdd-${id}.webm`, published],
  );
  getState(world).recordingId = id;
}

async function creditAddress(world: object, email: string, canListen: boolean): Promise<void> {
  await asOwner(`UPDATE public.user_recordings SET singer_name = 'Carla', singer_email = $2, singer_can_listen = $3 WHERE id = $1`, [
    getState(world).recordingId, email, canListen,
  ]);
}

async function makeCarlaTheSinger(world: object, canListen: boolean): Promise<void> {
  await asOwner('UPDATE public.user_recordings SET singer_profile_id = $2, singer_can_listen = $3 WHERE id = $1', [
    getState(world).recordingId, getState(world).carlaId, canListen,
  ]);
}

async function createCarla(): Promise<string> {
  const db = await seedDb();
  const id = randomUUID();
  await db.query(
    `INSERT INTO auth.users (id, instance_id, aud, role, email, created_at, updated_at)
     VALUES ($1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', $2, now(), now())`,
    [id, CARLA_EMAIL],
  );
  await db.query('UPDATE auth.users SET email_confirmed_at = now() WHERE id = $1', [id]);
  return id;
}

async function canHear(world: object, userId: string): Promise<boolean> {
  return (await queryAsUser(userId, 'SELECT id FROM public.user_recordings WHERE id = $1', [getState(world).recordingId])).length === 1;
}

async function messages(world: object): Promise<string[]> {
  const db = await seedDb();
  const { rows } = await db.query<{ type: string }>('SELECT type FROM public.notifications WHERE user_id = $1', [getState(world).carlaId]);
  return rows.map((r) => r.type);
}

Given('the owner lets {string} listen to a private recording of a public song', async function (this: object, email: string) {
  await addRecording(this);
  await creditAddress(this, email, true);
});

Given('the owner lets {string} listen to a recording of a private song', async function (this: object, email: string) {
  await addRecording(this, { song: false });
  await creditAddress(this, email, true);
});

Given('the owner credits {string} on a private recording without letting them listen', async function (this: object, email: string) {
  await addRecording(this);
  await creditAddress(this, email, false);
});

Given('Carla is a member', async function (this: object) {
  getState(this).carlaId = await createCarla();
});

When('Carla creates an account with that address and confirms it', async function (this: object) {
  getState(this).carlaId = await createCarla();
});

When('the owner makes Carla the singer of a private recording and lets Carla listen', async function (this: object) {
  await addRecording(this);
  await makeCarlaTheSinger(this, true);
});

When('the owner makes Carla the singer of a public recording and lets Carla listen', async function (this: object) {
  await addRecording(this, { published: true });
  await makeCarlaTheSinger(this, true);
});

When('the owner makes the recording private', async function (this: object) {
  await asOwner('UPDATE public.user_recordings SET is_public = false WHERE id = $1', [getState(this).recordingId]);
});

When('the owner makes the recording public', async function (this: object) {
  await asOwner('UPDATE public.user_recordings SET is_public = true, singer_consent_confirmed = true WHERE id = $1', [getState(this).recordingId]);
});

Then('Carla can hear the recording', async function (this: object) {
  assert.equal(await canHear(this, getState(this).carlaId!), true);
});

Then('Carla cannot hear the recording', async function (this: object) {
  assert.equal(await canHear(this, getState(this).carlaId!), false);
});

Then('another member cannot hear the recording', async function (this: object) {
  assert.equal(await canHear(this, await profileIdByEmail(OTHER_EMAIL)), false);
});

Then('Carla is the singer of the recording', async function (this: object) {
  const db = await seedDb();
  const { rows } = await db.query<{ singer_profile_id: string | null }>('SELECT singer_profile_id FROM public.user_recordings WHERE id = $1', [getState(this).recordingId]);
  assert.equal(rows[0].singer_profile_id, getState(this).carlaId);
});

Then('the recording no longer says that the singer can listen', async function (this: object) {
  const db = await seedDb();
  const { rows } = await db.query<{ singer_can_listen: boolean }>('SELECT singer_can_listen FROM public.user_recordings WHERE id = $1', [getState(this).recordingId]);
  assert.equal(rows[0].singer_can_listen, false);
});

Then('Carla has one message, that the recording was shared', async function (this: object) {
  assert.deepEqual(await messages(this), ['recording_shared']);
});

Then('Carla has one message, that Carla was added as singer', async function (this: object) {
  assert.deepEqual(await messages(this), ['added_as_singer']);
});

Given('the owner lets {string} listen to {int} private recordings', async function (this: object, email: string, count: number) {
  for (let i = 0; i < count; i++) {
    await addRecording(this);
    await creditAddress(this, email, true);
  }
});

Then('Carla can hear {int} recordings', async function (this: object, count: number) {
  const { carlaId } = getState(this);
  assert.equal((await queryAsUser(carlaId!, 'SELECT id FROM public.user_recordings WHERE singer_profile_id = $1', [carlaId])).length, count);
});

Then('Carla has one message, about {int} recordings', async function (this: object, count: number) {
  const db = await seedDb();
  const { rows } = await db.query<{ type: string; recordings: number }>(
    `SELECT type, (metadata->>'recording_count')::int AS recordings FROM public.notifications WHERE user_id = $1`,
    [getState(this).carlaId],
  );
  assert.deepEqual(rows, [{ type: 'added_as_singer', recordings: count }]);
});

// ─── The owner can stop it ───────────────────────────────────────────────────────

When('the owner no longer lets the singer listen', async function (this: object) {
  await asOwner('UPDATE public.user_recordings SET singer_can_listen = false WHERE id = $1', [getState(this).recordingId]);
});

When('the owner removes the singer', async function (this: object) {
  await asOwner('UPDATE public.user_recordings SET singer_profile_id = NULL, singer_can_listen = false WHERE id = $1', [getState(this).recordingId]);
});

When('the owner picks another singer', async function (this: object) {
  await asOwner('UPDATE public.user_recordings SET singer_profile_id = $2 WHERE id = $1', [getState(this).recordingId, await profileIdByEmail(OTHER_EMAIL)]);
});

Then('Carla has no message about the recording', async function (this: object) {
  assert.deepEqual(await messages(this), []);
});

When(/^(the owner|Carla) ends the share with Carla$/, async function (this: object, who: string) {
  const { recordingId, carlaId } = getState(this);
  await asUser(
    who === 'Carla' ? carlaId! : await profileIdByEmail(OWNER_EMAIL),
    'DELETE FROM public.recording_shares WHERE recording_id = $1 AND shared_with_user_id = $2',
    [recordingId, carlaId],
  );
});

When('the owner renames the recording', async function (this: object) {
  await asOwner(`UPDATE public.user_recordings SET recording_name = 'New name' WHERE id = $1`, [getState(this).recordingId]);
});

Given('the owner shared a private recording with Carla by hand and made Carla its singer', async function (this: object) {
  await addRecording(this);
  await asOwner('INSERT INTO public.recording_shares (recording_id, shared_with_user_id) VALUES ($1, $2)', [getState(this).recordingId, getState(this).carlaId]);
  await makeCarlaTheSinger(this, false);
});

When('the credit is given back and Carla creates a new account', async function (this: object) {
  const db = await seedDb();
  const first = getState(this).carlaId;
  await db.query('SELECT public.fn_restore_credited_recordings($1, $2)', [first, CARLA_EMAIL]);
  await db.query('DELETE FROM auth.users WHERE id = $1', [first]);
  getState(this).carlaId = await createCarla();
});

When('Carla deletes the account', async function (this: object) {
  const db = await seedDb();
  await db.query('DELETE FROM auth.users WHERE id = $1', [getState(this).carlaId]);
});

Then('the recording has no singer profile and no shares', async function (this: object) {
  const db = await seedDb();
  const { rows } = await db.query<{ singer_profile_id: string | null; shares: number }>(
    `SELECT ur.singer_profile_id, (SELECT count(*)::int FROM public.recording_shares rs WHERE rs.recording_id = ur.id) AS shares
       FROM public.user_recordings ur WHERE ur.id = $1`,
    [getState(this).recordingId],
  );
  assert.deepEqual(rows, [{ singer_profile_id: null, shares: 0 }]);
});

Given('the account of Carla is suspended', async function (this: object) {
  const db = await seedDb();
  await db.query(`UPDATE public.profiles SET status = 'suspended' WHERE id = $1`, [getState(this).carlaId]);
});

Then('the recording is private and not shared', async function (this: object) {
  const db = await seedDb();
  const { rows } = await db.query<{ is_public: boolean; shares: number }>(
    `SELECT ur.is_public, (SELECT count(*)::int FROM public.recording_shares rs WHERE rs.recording_id = ur.id) AS shares
       FROM public.user_recordings ur WHERE ur.id = $1`,
    [getState(this).recordingId],
  );
  assert.deepEqual(rows, [{ is_public: false, shares: 0 }]);
});

Given('the account of Carla is active again', async function (this: object) {
  const db = await seedDb();
  await db.query(`UPDATE public.profiles SET status = 'active' WHERE id = $1`, [getState(this).carlaId]);
});

Given('the owner makes the song private', async function (this: object) {
  const db = await seedDb();
  await db.query(
    `UPDATE public.compositions SET is_public = false
      WHERE id = (SELECT sv.composition_id FROM public.user_recordings ur JOIN public.song_versions sv ON sv.id = ur.song_version_id WHERE ur.id = $1)`,
    [getState(this).recordingId],
  );
});

// ─── No invitation for a recording the singer could not hear ─────────────────────

Given('the owner credits {string} on a recording of a private song', async function (this: object, email: string) {
  await addRecording(this, { song: false });
  await creditAddress(this, email, true);
});

Given('the owner credits {string} on a published recording without letting them listen', async function (this: object, email: string) {
  await addRecording(this, { published: true });
  await creditAddress(this, email, false);
});

Given('the owner credits {string} on a private recording and lets them listen', async function (this: object, email: string) {
  await addRecording(this);
  await creditAddress(this, email, true);
});

Given('the owner lets the singer listen after all', async function (this: object) {
  await asOwner('UPDATE public.user_recordings SET singer_can_listen = true WHERE id = $1', [getState(this).recordingId]);
});

async function decide(world: object): Promise<void> {
  const db = await seedDb();
  const { rows } = await db.query<{ r: { outcome: string } }>('SELECT public.fn_process_singer_invite($1, $2, true) AS r', [
    await profileIdByEmail(OWNER_EMAIL), getState(world).recordingId,
  ]);
  getState(world).decision = rows[0].r.outcome;
}

When('the app decides about inviting Carla', async function (this: object) {
  await decide(this);
});

When('the app decides about inviting Carla {int} times', async function (this: object, times: number) {
  for (let i = 0; i < times; i++) await decide(this);
});

Then('the decision is {string}', function (this: object, decision: string) {
  assert.equal(getState(this).decision, decision);
});
