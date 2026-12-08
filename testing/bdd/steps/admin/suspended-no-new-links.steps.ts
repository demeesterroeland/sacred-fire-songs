import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { profileIdByEmail, queryAsUser, seedDb } from '../../support/db';

// Story 3.6.12 (#847): @seed steps. "Tester" is the seeded expert, renamed for the scenario; the
// member who searches, records and shares is the seeded member.

const OWNER_EMAIL = 'member@sfs.example';
const TESTER_EMAIL = 'expert@sfs.example';

interface State {
  results?: { id: string }[];
  recordingId?: string;
  linked?: number;
  strangerRecordingId?: string;
  /** What the invitation function decided for Tester's address (server side only). */
  decision?: string;
  /** What the refused request raised (null = it went through). */
  refusals: ({ code?: string; hint?: string } | null)[];
}

const state = new WeakMap<object, State>();
function getState(world: object): State {
  if (!state.has(world)) state.set(world, { refusals: [] });
  return state.get(world)!;
}

async function setStatus(status: 'active' | 'suspended'): Promise<void> {
  const db = await seedDb();
  await db.query('UPDATE public.profiles SET status = $2 WHERE id = $1', [await profileIdByEmail(TESTER_EMAIL), status]);
}

Given('"Tester" is a member', async function () {
  const db = await seedDb();
  await db.query(`UPDATE public.profiles SET full_name = 'Tester' WHERE id = $1`, [await profileIdByEmail(TESTER_EMAIL)]);
});

Given('"Tester" is suspended', async function () {
  await setStatus('suspended');
});

When('a member searches for "Tester" in the singer or the share dialog', async function (this: object) {
  getState(this).results = await queryAsUser<{ id: string }>(
    await profileIdByEmail(OWNER_EMAIL),
    `SELECT id FROM public.search_users_for_sharing('Tester')`,
  );
});

Then('"Tester" is not in the results', async function (this: object) {
  assert.deepEqual(getState(this).results, []);
});

/** A recording of the member, without a singer. */
async function addRecording(): Promise<string> {
  const db = await seedDb();
  const id = randomUUID();
  const owner = await profileIdByEmail(OWNER_EMAIL);
  const { rows } = await db.query<{ id: string }>(
    'SELECT sv.id FROM public.song_versions sv JOIN public.compositions c ON c.id = sv.composition_id WHERE c.is_public ORDER BY sv.id LIMIT 1',
  );
  await db.query(
    `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path)
     VALUES ($1, $2, $3, 'Take', $4)`,
    [id, owner, rows[0].id, `${owner}/bdd-${id}.webm`],
  );
  return id;
}

/** Runs a statement as the member (RLS and guards apply) and keeps it; returns what it raised. */
async function asOwner(sql: string, params: unknown[]): Promise<{ code?: string; hint?: string } | null> {
  const db = await seedDb();
  const owner = await profileIdByEmail(OWNER_EMAIL);
  await db.query('SAVEPOINT as_owner');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: owner, role: 'authenticated' })]);
    await db.query('SET LOCAL ROLE authenticated');
    await db.query(sql, params);
    await db.query('RESET ROLE');
    await db.query('RELEASE SAVEPOINT as_owner');
    return null;
  } catch (error) {
    await db.query('ROLLBACK TO SAVEPOINT as_owner');
    await db.query('RELEASE SAVEPOINT as_owner');
    return error as { code?: string; hint?: string };
  }
}

const SET_SINGER = 'UPDATE public.user_recordings SET singer_profile_id = $2 WHERE id = $1';

async function setTesterAsSinger(recordingId: string) {
  return asOwner(SET_SINGER, [recordingId, await profileIdByEmail(TESTER_EMAIL)]);
}

async function recordingRow(id: string) {
  const db = await seedDb();
  const { rows } = await db.query<{ singer_profile_id: string | null; recording_name: string }>(
    'SELECT singer_profile_id, recording_name FROM public.user_recordings WHERE id = $1',
    [id],
  );
  return rows[0];
}

When('a member sends a request that sets "Tester" as singer', async function (this: object) {
  const s = getState(this);
  s.recordingId = await addRecording();
  s.refusals.push(await setTesterAsSinger(s.recordingId));
  // A new recording that names the singer straight away is a new link too.
  const owner = await profileIdByEmail(OWNER_EMAIL);
  s.refusals.push(
    await asOwner(
      `INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path, singer_profile_id)
       SELECT $1, sv.id, 'Take', $1::uuid::text || '/bdd-insert.webm', $2 FROM public.song_versions sv ORDER BY sv.id LIMIT 1`,
      [owner, await profileIdByEmail(TESTER_EMAIL)],
    ),
  );
});

Then('the database refuses it', async function (this: object) {
  const { refusals } = getState(this);
  assert.ok(refusals.length > 0, 'no request was sent');
  for (const refusal of refusals) {
    assert.equal(refusal?.code, '42501');
    assert.equal(refusal?.hint, 'account_unavailable');
  }
});

Given('a recording already has "Tester" as singer', async function (this: object) {
  const s = getState(this);
  s.recordingId = await addRecording();
  assert.equal(await setTesterAsSinger(s.recordingId), null);
});

Then('the recording still shows "Tester" as singer', async function (this: object) {
  assert.equal((await recordingRow(getState(this).recordingId!)).singer_profile_id, await profileIdByEmail(TESTER_EMAIL));
});

Then('the owner can still rename the recording', async function (this: object) {
  const id = getState(this).recordingId!;
  assert.equal(await asOwner(`UPDATE public.user_recordings SET recording_name = 'Renamed' WHERE id = $1`, [id]), null);
  assert.equal((await recordingRow(id)).recording_name, 'Renamed');
});

Then('saving "Tester" as singer of that recording again still works', async function (this: object) {
  assert.equal(await setTesterAsSinger(getState(this).recordingId!), null);
});

Then('the owner can still remove the singer', async function (this: object) {
  const id = getState(this).recordingId!;
  assert.equal(await asOwner(SET_SINGER, [id, null]), null);
  assert.equal((await recordingRow(id)).singer_profile_id, null);
});

Given('"Tester" was suspended and is reactivated', async function () {
  await setStatus('suspended');
  await setStatus('active');
});

Then('"Tester" can be added as singer again', async function (this: object) {
  const id = await addRecording();
  assert.equal(await setTesterAsSinger(id), null);
  assert.equal((await recordingRow(id)).singer_profile_id, await profileIdByEmail(TESTER_EMAIL));
});

// An upsert runs the insert guard before it finds the existing row: it must not count as a new link.
Then('writing the whole recording again with the same singer still works', async function (this: object) {
  const id = getState(this).recordingId!;
  assert.equal(
    await asOwner(
      `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_profile_id)
       SELECT $1, $2, sv.id, 'Upserted', $2::uuid::text || '/bdd-upsert.webm', $3 FROM public.song_versions sv ORDER BY sv.id LIMIT 1
       ON CONFLICT (id) DO UPDATE SET recording_name = excluded.recording_name, singer_profile_id = excluded.singer_profile_id`,
      [id, await profileIdByEmail(OWNER_EMAIL), await profileIdByEmail(TESTER_EMAIL)],
    ),
    null,
  );
  assert.equal((await recordingRow(id)).recording_name, 'Upserted');
});

const SHARE = 'INSERT INTO public.recording_shares (recording_id, shared_with_user_id) VALUES ($1, $2)';

async function shareWithTester(recordingId: string) {
  return asOwner(SHARE, [recordingId, await profileIdByEmail(TESTER_EMAIL)]);
}

async function shareCount(recordingId: string): Promise<number> {
  const db = await seedDb();
  const { rows } = await db.query<{ n: number }>(
    'SELECT count(*)::int AS n FROM public.recording_shares WHERE recording_id = $1 AND shared_with_user_id = $2',
    [recordingId, await profileIdByEmail(TESTER_EMAIL)],
  );
  return rows[0].n;
}

When('a member sends a request that shares a recording with "Tester"', async function (this: object) {
  getState(this).refusals.push(await shareWithTester(await addRecording()));
});

Given('a recording is already shared with "Tester"', async function (this: object) {
  const s = getState(this);
  s.recordingId = await addRecording();
  assert.equal(await shareWithTester(s.recordingId), null);
});

Then('the recording is still shared with "Tester"', async function (this: object) {
  assert.equal(await shareCount(getState(this).recordingId!), 1);
});

// The app treats "already shared" (23505) as success; a suspension must not turn it into a refusal.
Then('sharing it with "Tester" again changes nothing', async function (this: object) {
  const id = getState(this).recordingId!;
  assert.equal((await shareWithTester(id))?.code, '23505');
  assert.equal(await shareCount(id), 1);
});

Then('a recording can be shared with "Tester" again', async function () {
  const id = await addRecording();
  assert.equal(await shareWithTester(id), null);
  assert.equal(await shareCount(id), 1);
});

async function creditTester(recordingId: string): Promise<void> {
  const db = await seedDb();
  await db.query(`UPDATE public.user_recordings SET singer_name = 'T', singer_email = $2 WHERE id = $1`, [recordingId, TESTER_EMAIL]);
}

Given("a recording credits Tester's e-mail address", async function (this: object) {
  const s = getState(this);
  s.recordingId = await addRecording();
  await creditTester(s.recordingId);
});

When("the server links the recordings that credit Tester's address", async function (this: object) {
  const db = await seedDb();
  const { rows } = await db.query<{ n: number }>('SELECT public.fn_link_credited_recordings($1) AS n', [
    await profileIdByEmail(TESTER_EMAIL),
  ]);
  getState(this).linked = rows[0].n;
});

Then('nothing is linked and nothing fails', async function (this: object) {
  const s = getState(this);
  assert.equal(s.linked, 0);
  assert.equal((await recordingRow(s.recordingId!)).singer_profile_id, null);
});

Given("Tester's address is {word}", async function (word: string) {
  assert.equal(word, 'confirmed');
  const db = await seedDb();
  await db.query('UPDATE auth.users SET email_confirmed_at = coalesce(email_confirmed_at, now()) WHERE id = $1', [
    await profileIdByEmail(TESTER_EMAIL),
  ]);
});

Given("Tester's address is not confirmed", async function () {
  const db = await seedDb();
  await db.query('UPDATE auth.users SET email_confirmed_at = NULL WHERE id = $1', [await profileIdByEmail(TESTER_EMAIL)]);
});

/** What the attribution action does after saving the typed address: the trusted server asks what to do. */
async function invite(recordingId: string, canSend: boolean): Promise<string> {
  const db = await seedDb();
  const { rows } = await db.query<{ r: { outcome: string } }>('SELECT public.fn_process_singer_invite($1, $2, $3) AS r', [
    await profileIdByEmail(OWNER_EMAIL),
    recordingId,
    canSend,
  ]);
  return rows[0].r.outcome;
}

async function creditBoth(world: object, canSend: boolean): Promise<void> {
  const s = getState(world);
  s.recordingId = await addRecording();
  s.strangerRecordingId = await addRecording();
  await creditTester(s.recordingId);
  const db = await seedDb();
  await db.query(`UPDATE public.user_recordings SET singer_name = 'T', singer_email = $2 WHERE id = $1`, [
    s.strangerRecordingId,
    `nobody-${randomUUID()}@sfs.example`,
  ]);
  // Only a singer who can hear the recording is invited (Story 4.6.12, #892).
  await db.query('UPDATE public.user_recordings SET singer_can_listen = true WHERE id = ANY($1)', [[s.recordingId, s.strangerRecordingId]]);
  s.decision = await invite(s.recordingId, canSend);
  const stranger = await invite(s.strangerRecordingId, canSend);
  // The control: an address nobody uses is invited (or skipped without a mail server).
  assert.equal(stranger, canSend ? 'reserved' : 'skipped');
  if (canSend) {
    await db.query(`UPDATE public.singer_invitations SET status = 'sent' WHERE recording_id = $1`, [s.strangerRecordingId]);
  }
}

When("a member credits Tester's address and, on another recording, an address nobody uses", async function (this: object) {
  await creditBoth(this, true);
});

When('a member credits both addresses while no mail can be sent', async function (this: object) {
  await creditBoth(this, false);
});

Then("no invitation is to be sent to Tester's address", async function (this: object) {
  assert.notEqual(getState(this).decision, 'reserved');
});

Then("Tester's recording is not linked", async function (this: object) {
  assert.equal((await recordingRow(getState(this).recordingId!)).singer_profile_id, null);
});

Then('the owner sees both recordings in the same way', async function (this: object) {
  const s = getState(this);
  const ids = [s.recordingId!, s.strangerRecordingId!];
  const owner = await profileIdByEmail(OWNER_EMAIL);
  const invited = await queryAsUser<{ recording_id: string }>(
    owner,
    'SELECT recording_id FROM public.own_recording_singer_invited($1)',
    [ids],
  );
  const shown = invited.map((r) => r.recording_id);
  assert.equal(shown.includes(ids[0]), shown.includes(ids[1]), 'one shows "Pending invite" and the other does not');
});
