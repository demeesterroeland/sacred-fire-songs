import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { profileIdByEmail, queryAsUser, seedDb } from '../../support/db';
import { takeStatusPills } from '../../../../lib/songs/takeStatus';

// Story 3.6.8 (#675): @seed steps. Bart is the seeded member who owns the recordings; Ana is a new account.

const OWNER_EMAIL = 'member@sfs.example';
const OWNERS: Record<string, string> = { Bart: OWNER_EMAIL, gatekeeper: 'gatekeeper@sfs.example' };

interface TakeRow {
  id: string;
  is_public: boolean;
  singer_consent_confirmed: boolean;
}

interface LinkState {
  recordingIds: string[];
  anaId?: string;
  /** The e-mail address a recording stores, for the scenarios that sign Ana up later. */
  storedEmail?: string;
  /** The profile a recording was already linked to. */
  existingProfileId?: string;
  before?: TakeRow[];
  /** Set on the new account's profile before its address is confirmed. */
  profileName?: string;
}

const state = new WeakMap<object, LinkState>();
function getState(world: object): LinkState {
  if (!state.has(world)) state.set(world, { recordingIds: [] });
  return state.get(world)!;
}

async function anySongVersionId(): Promise<string> {
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>(
    'SELECT sv.id FROM public.song_versions sv JOIN public.compositions c ON c.id = sv.composition_id WHERE c.is_public ORDER BY sv.id LIMIT 1',
  );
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

Given('Bart credited {string} with the e-mail {string} on {int} recording(s)', async function (
  this: object, name: string, email: string, count: number,
) {
  const owner = await profileIdByEmail(OWNER_EMAIL);
  for (let i = 0; i < count; i++) getState(this).recordingIds.push(await addRecording(owner, name, email));
});

/** Inserts an auth user the way the auth server does: confirmed or not. */
async function createAuthUser(email: string, confirmed: boolean, invited = false): Promise<string> {
  const db = await seedDb();
  const id = randomUUID();
  await db.query(
    `INSERT INTO auth.users (id, instance_id, aud, role, email, email_confirmed_at, invited_at, created_at, updated_at)
     VALUES ($1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', $2, $3, $4, now(), now())`,
    [id, email, confirmed ? new Date().toISOString() : null, invited ? new Date().toISOString() : null],
  );
  return id;
}

async function confirmAuthUser(id: string): Promise<void> {
  const db = await seedDb();
  await db.query('UPDATE auth.users SET email_confirmed_at = now() WHERE id = $1', [id]);
}

When('Ana signs up with {string} and confirms her e-mail', async function (this: object, email: string) {
  const s = getState(this);
  s.anaId = await createAuthUser(email, false);
  if (s.profileName !== undefined) {
    const db = await seedDb();
    await db.query('UPDATE public.profiles SET full_name = $2 WHERE id = $1', [s.anaId, s.profileName]);
  }
  await confirmAuthUser(s.anaId);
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

// ─── The other scenarios ─────────────────────────────────────────────────────────

Given('a recording credits {string}', async function (this: object, email: string) {
  const owner = await profileIdByEmail(OWNER_EMAIL);
  getState(this).recordingIds.push(await addRecording(owner, 'Ana', email));
});

When('someone signs up with {string} but does not confirm', async function (this: object, email: string) {
  getState(this).anaId = await createAuthUser(email, false);
});

Then('the recording is not linked', async function (this: object) {
  const rows = await readRecordings(getState(this).recordingIds);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].singer_profile_id, null);
  assert.equal(rows[0].singer_email, 'ana@example.org');
});

Given('a recording already has a singer profile', async function (this: object) {
  const s = getState(this);
  const owner = await profileIdByEmail(OWNER_EMAIL);
  s.existingProfileId = await profileIdByEmail('expert@sfs.example');
  const id = await addRecording(owner, 'Nina', null);
  const db = await seedDb();
  await db.query('UPDATE public.user_recordings SET singer_profile_id = $2 WHERE id = $1', [id, s.existingProfileId]);
  s.recordingIds.push(id);
});

Given('it also stores {string}', async function (this: object, email: string) {
  const s = getState(this);
  s.storedEmail = email;
  const db = await seedDb();
  await db.query('UPDATE public.user_recordings SET singer_email = $2 WHERE id = $1', [s.recordingIds[0], email]);
});

When('Ana confirms her account', async function (this: object) {
  const s = getState(this);
  assert.ok(s.storedEmail, 'a stored address is needed to sign Ana up with');
  s.anaId = await createAuthUser(s.storedEmail, false);
  await confirmAuthUser(s.anaId);
});

Then('the existing singer profile is kept', async function (this: object) {
  const s = getState(this);
  const rows = await readRecordings(s.recordingIds);
  assert.equal(rows[0].singer_profile_id, s.existingProfileId);
  assert.notEqual(rows[0].singer_profile_id, s.anaId);
  assert.equal(rows[0].singer_name, 'Nina');
});

Then('the stored singer e-mail stays on that recording', async function (this: object) {
  const rows = await readRecordings(getState(this).recordingIds);
  assert.equal(rows[0].singer_email, getState(this).storedEmail);
});

/** The owner's own take list as the app reads it: the row plus the singer's public profile. */
async function ownerPills(recordingId: string) {
  const owner = await profileIdByEmail(OWNER_EMAIL);
  const rows = await queryAsUser<{ singer_profile_id: string | null; singer_name: string | null }>(
    owner,
    'SELECT singer_profile_id, singer_name FROM public.user_recordings WHERE id = $1',
    [recordingId],
  );
  assert.equal(rows.length, 1);
  const profiles = rows[0].singer_profile_id
    ? await queryAsUser<{ id: string; full_name: string | null; is_musician: boolean }>(
        owner,
        'SELECT id, full_name, is_musician FROM public.public_profiles WHERE id = $1',
        [rows[0].singer_profile_id],
      )
    : [];
  // "Pending invite" needs an invitation that was really sent (Story 3.6.7, #674).
  const invited = await queryAsUser<{ recording_id: string }>(owner, 'SELECT recording_id FROM public.own_recording_singer_invited($1)', [[recordingId]]);
  return takeStatusPills({
    is_owner: true,
    is_public: false,
    singer_profile_id: rows[0].singer_profile_id,
    singer_name: rows[0].singer_name,
    singer_invited: invited.length > 0,
    singer_profile: profiles[0] ? { id: profiles[0].id, full_name: profiles[0].full_name, is_musician: profiles[0].is_musician } : null,
  } as Parameters<typeof takeStatusPills>[0]);
}

Given('a recording credits {string} with the e-mail {string} and shows {string} to its owner', async function (
  this: object, name: string, email: string, status: string,
) {
  const s = getState(this);
  s.storedEmail = email;
  s.recordingIds.push(await addRecording(await profileIdByEmail(OWNER_EMAIL), name, email));
  // The invitation went out (Story 3.6.7, #674): only then does the take show "Pending invite".
  const db = await seedDb();
  // Only a singer who can hear the recording is invited (Story 4.6.12, #892).
  await db.query('UPDATE public.user_recordings SET singer_can_listen = true WHERE id = $1', [s.recordingIds[0]]);
  const { rows: sent } = await db.query<{ res: { invitation_id: string } }>(
    'SELECT public.fn_process_singer_invite($1, $2, true) AS res',
    [await profileIdByEmail(OWNER_EMAIL), s.recordingIds[0]],
  );
  await db.query('SELECT public.fn_finish_singer_invite($1, true)', [sent[0].res.invitation_id]);
  const pills = await ownerPills(s.recordingIds[0]);
  assert.equal(status, 'Pending invite');
  assert.deepEqual(pills.map((p) => p.kind), ['pending']);
});

When("the recording is linked to Ana's profile", async function (this: object) {
  const s = getState(this);
  assert.ok(s.storedEmail);
  s.anaId = await createAuthUser(s.storedEmail, false);
  await confirmAuthUser(s.anaId);
});

Then('the owner no longer sees {string} or {string} on that take', async function (this: object, a: string, b: string) {
  assert.deepEqual([a, b], ['Pending invite', 'Singer has no account']);
  const pills = await ownerPills(getState(this).recordingIds[0]);
  assert.equal(pills.some((p) => p.kind === 'pending'), false);
  const rows = await readRecordings(getState(this).recordingIds);
  assert.equal(rows[0].singer_profile_id, getState(this).anaId);
});

When('Ana is invited with {string} and accepts the invite', async function (this: object, email: string) {
  const s = getState(this);
  s.anaId = await createAuthUser(email, false, true);
  const before = await readRecordings(s.recordingIds);
  assert.ok(before.every((r) => r.singer_profile_id === null), 'an invite alone links nothing');
  await confirmAuthUser(s.anaId);
});

When('an account for {string} is created already confirmed', async function (this: object, email: string) {
  getState(this).anaId = await createAuthUser(email, true);
});

async function readTakes(ids: string[]): Promise<TakeRow[]> {
  const db = await seedDb();
  const { rows } = await db.query<TakeRow>(
    'SELECT id, is_public, singer_consent_confirmed FROM public.user_recordings WHERE id = ANY($1) ORDER BY recording_name',
    [ids],
  );
  return rows;
}

Given(
  'Bart credited {string} with the e-mail {string} on a private take and on a public take with consent',
  async function (this: object, name: string, email: string) {
    const s = getState(this);
    const owner = await profileIdByEmail(OWNER_EMAIL);
    const db = await seedDb();
    const { rows: versions } = await db.query<{ id: string }>(
      `SELECT sv.id FROM public.song_versions sv JOIN public.compositions c ON c.id = sv.composition_id
        WHERE c.is_public ORDER BY sv.id LIMIT 1`,
    );
    assert.ok(versions[0], 'a version of a public song is needed');
    for (const isPublic of [false, true]) {
      const id = randomUUID();
      await db.query(
        `INSERT INTO public.user_recordings
           (id, user_id, song_version_id, recording_name, storage_path, singer_name, singer_email, is_public, singer_consent_confirmed)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)`,
        [id, owner, versions[0].id, isPublic ? 'Public take' : 'Private take', `${owner}/bdd-${id}.webm`, name, email, isPublic],
      );
      s.recordingIds.push(id);
    }
    s.before = await readTakes(s.recordingIds);
  },
);

Then('both takes keep their visibility and consent as they were', async function (this: object) {
  const s = getState(this);
  const after = await readTakes(s.recordingIds);
  assert.deepEqual(after, s.before);
  assert.deepEqual(after.map((t) => [t.is_public, t.singer_consent_confirmed]).sort(), [[false, false], [true, true]]);
  for (const row of await readRecordings(s.recordingIds)) assert.equal(row.singer_profile_id, s.anaId);
});

// ─── Notifications ───────────────────────────────────────────────────────────────

interface NotificationRow {
  user_id: string;
  actor_id: string | null;
  type: string;
  recording_id: string | null;
  composition_id: string | null;
  metadata: Record<string, unknown>;
}

async function joinedNotifications(): Promise<NotificationRow[]> {
  const db = await seedDb();
  const { rows } = await db.query<NotificationRow>(
    `SELECT user_id, actor_id, type, recording_id, composition_id, metadata FROM public.notifications WHERE type = 'credited_singer_linked'`,
  );
  return rows;
}

Given('the gatekeeper credited {string} with the e-mail {string} on {int} recording(s)', async function (
  this: object, name: string, email: string, count: number,
) {
  const owner = await profileIdByEmail(OWNERS.gatekeeper);
  for (let i = 0; i < count; i++) getState(this).recordingIds.push(await addRecording(owner, name, email));
});

async function assertOneJoinedNotification(world: object, who: string): Promise<NotificationRow> {
  const ownerId = await profileIdByEmail(OWNERS[who]);
  const rows = (await joinedNotifications()).filter((n) => n.user_id === ownerId);
  assert.equal(rows.length, 1, `${who} should get exactly one notification`);
  assert.equal(rows[0].actor_id, getState(world).anaId);
  // The bell opens the owner's first linked take (oldest, then lowest id) and its song.
  const db = await seedDb();
  const { rows: first } = await db.query<{ id: string; composition_id: string }>(
    `SELECT ur.id, sv.composition_id FROM public.user_recordings ur
       JOIN public.song_versions sv ON sv.id = ur.song_version_id
      WHERE ur.id = ANY($1) AND ur.user_id = $2
      ORDER BY ur.created_at, ur.id LIMIT 1`,
    [getState(world).recordingIds, ownerId],
  );
  assert.equal(rows[0].recording_id, first[0].id);
  assert.equal(rows[0].composition_id, first[0].composition_id);
  return rows[0];
}

Then('Bart gets one notification that Ana joined and is linked', async function (this: object) {
  const row = await assertOneJoinedNotification(this, 'Bart');
  assert.equal(row.metadata.singer_name, 'Ana');
  assert.equal(row.metadata.recording_count, 2);
});

Then('the gatekeeper gets one notification that Ana joined and is linked', async function (this: object) {
  const row = await assertOneJoinedNotification(this, 'gatekeeper');
  assert.equal(row.metadata.singer_name, 'Ana B');
  assert.equal(row.metadata.recording_count, 1);
});

Then('that notification contains no e-mail address', async function () {
  const rows = await joinedNotifications();
  assert.ok(rows.length > 0);
  for (const row of rows) assert.equal(JSON.stringify(row).includes('@'), false, JSON.stringify(row));
});

Then('nobody else is notified', async function () {
  const owners = await Promise.all([OWNERS.Bart, OWNERS.gatekeeper].map(profileIdByEmail));
  const rows = await joinedNotifications();
  assert.deepEqual(rows.map((r) => r.user_id).sort(), owners.sort());
});

Given('Bart credited a singer without a name with the e-mail {string} on {int} recording(s)', async function (
  this: object, email: string, count: number,
) {
  const owner = await profileIdByEmail(OWNER_EMAIL);
  for (let i = 0; i < count; i++) getState(this).recordingIds.push(await addRecording(owner, null, email));
});

Given("the new account's profile name is {string}", function (this: object, name: string) {
  getState(this).profileName = name;
});

Then('the notification to Bart names no singer', async function () {
  const ownerId = await profileIdByEmail(OWNER_EMAIL);
  const rows = (await joinedNotifications()).filter((n) => n.user_id === ownerId);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].metadata.singer_name, '');
});
