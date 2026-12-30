import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { profileIdByEmail, queryAsUser, seedDb } from '../../support/db';

// Story 4.6.10 (#848): @seed steps. Bart is the seeded member; Ana is a new account. The owner's writes run
// as the authenticated role, so row-level security and the triggers apply as for the app.

const OWNER_EMAIL = 'member@sfs.example';
const ANA_EMAIL = 'ana@example.org';
const SONG_TITLE = 'Singer Notice Song';

interface Notice {
  type: string;
  actor_id: string | null;
  recording_id: string | null;
  composition_id: string | null;
  metadata: { actor_name?: string; song_title?: string; recording_count?: number };
}

interface State {
  anaId?: string;
  recordingIds: string[];
}

const state = new WeakMap<object, State>();
function getState(world: object): State {
  if (!state.has(world)) state.set(world, { recordingIds: [] });
  return state.get(world)!;
}

async function createSong(isPublic: boolean, title = SONG_TITLE): Promise<string> {
  const db = await seedDb();
  const owner = await profileIdByEmail(OWNER_EMAIL);
  const composition = randomUUID();
  const version = randomUUID();
  await db.query('INSERT INTO public.compositions (id, title, owner_id, is_public) VALUES ($1, $2, $3, $4)', [
    composition, title, owner, isPublic,
  ]);
  await db.query(
    `INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
     VALUES ($1, $2, 'Main', '[Am]La', $3)`,
    [version, composition, owner],
  );
  return version;
}

/** Runs a statement as the member and keeps it. */
async function asOwner(sql: string, params: unknown[]): Promise<void> {
  const db = await seedDb();
  const owner = await profileIdByEmail(OWNER_EMAIL);
  await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: owner, role: 'authenticated' })]);
  await db.query('SET LOCAL ROLE authenticated');
  await db.query(sql, params);
  await db.query('RESET ROLE');
}

interface Visibility {
  /** The song is public (default true). */
  song?: boolean;
  /** The recording is published, with consent (default: as the song). */
  published?: boolean;
}

/** A recording of Bart's. By default one that anybody signed in can play. */
async function addRecording(world: object, visibility: Visibility = {}): Promise<string> {
  const song = visibility.song ?? true;
  const published = visibility.published ?? song;
  const db = await seedDb();
  const owner = await profileIdByEmail(OWNER_EMAIL);
  const id = randomUUID();
  await db.query(
    `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, is_public, singer_consent_confirmed)
     VALUES ($1, $2, $3, 'Secret take name', $4, $5, $5)`,
    [id, owner, await createSong(song), `${owner}/bdd-${id}.webm`, published],
  );
  getState(world).recordingIds.push(id);
  return id;
}

async function setSinger(recordingId: string, singerId: string | null): Promise<void> {
  await asOwner('UPDATE public.user_recordings SET singer_profile_id = $2 WHERE id = $1', [recordingId, singerId]);
}

async function noticesFor(userId: string): Promise<Notice[]> {
  const db = await seedDb();
  const { rows } = await db.query<Notice>(
    `SELECT type, actor_id, recording_id, composition_id, metadata FROM public.notifications WHERE user_id = $1`,
    [userId],
  );
  return rows;
}

async function bartName(): Promise<string> {
  const db = await seedDb();
  const { rows } = await db.query<{ full_name: string }>('SELECT full_name FROM public.profiles WHERE id = $1', [
    await profileIdByEmail(OWNER_EMAIL),
  ]);
  return rows[0].full_name;
}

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

Given('Ana has an account', async function (this: object) {
  getState(this).anaId = await createAuthUser(ANA_EMAIL, true);
});

When('Bart sets Ana as the singer of a recording', async function (this: object) {
  await setSinger(await addRecording(this), getState(this).anaId!);
});

Given('Bart already set Ana as the singer of a recording', async function (this: object) {
  await setSinger(await addRecording(this), getState(this).anaId!);
});

When('Bart saves the same singer again', async function (this: object) {
  const s = getState(this);
  await setSinger(s.recordingIds[0], s.anaId!);
});

Then('Ana has one notification that Bart added her as singer', async function (this: object) {
  const notices = await noticesFor(getState(this).anaId!);
  assert.equal(notices.length, 1);
  assert.equal(notices[0].type, 'added_as_singer');
  assert.equal(notices[0].actor_id, await profileIdByEmail(OWNER_EMAIL));
  assert.equal(notices[0].metadata.actor_name, await bartName());
  assert.equal(notices[0].metadata.recording_count, 1);
});

Then('it names the song', async function (this: object) {
  const [notice] = await noticesFor(getState(this).anaId!);
  assert.equal(notice.metadata.song_title, SONG_TITLE);
});

Then('Ana gets no second notification', async function (this: object) {
  assert.equal((await noticesFor(getState(this).anaId!)).length, 1);
});

// Not "Bart credited {string} with the e-mail ...": that step belongs to Story 3.6.8.
Given('Bart credited {string} on {int} recordings', async function (this: object, email: string, count: number) {
  const db = await seedDb();
  for (let i = 0; i < count; i++) {
    const id = await addRecording(this);
    await db.query(`UPDATE public.user_recordings SET singer_name = 'Ana', singer_email = $2 WHERE id = $1`, [id, email]);
  }
});

When('Ana signs up with that address and confirms it', async function (this: object) {
  const db = await seedDb();
  const id = await createAuthUser(ANA_EMAIL, false);
  getState(this).anaId = id;
  await db.query('UPDATE auth.users SET email_confirmed_at = now() WHERE id = $1', [id]);
});

Then('Ana has one notification that Bart added her as singer on {int} recordings', async function (this: object, count: number) {
  const notices = await noticesFor(getState(this).anaId!);
  assert.equal(notices.length, 1);
  assert.equal(notices[0].type, 'added_as_singer');
  assert.equal(notices[0].metadata.actor_name, await bartName());
  assert.equal(notices[0].metadata.recording_count, count);
});

When('Bart adds a recording with Ana as its singer', async function (this: object) {
  const owner = await profileIdByEmail(OWNER_EMAIL);
  const id = randomUUID();
  await asOwner(
    `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_profile_id, is_public, singer_consent_confirmed)
     VALUES ($1, $2, $3, 'Take', $4, $5, true, true)`,
    [id, owner, await createSong(true), `${owner}/bdd-${id}.webm`, getState(this).anaId],
  );
});

When('Bart sets himself as the singer of a recording', async function (this: object) {
  await setSinger(await addRecording(this), await profileIdByEmail(OWNER_EMAIL));
});

Then('Bart gets no notification about being added', async function () {
  const notices = await noticesFor(await profileIdByEmail(OWNER_EMAIL));
  assert.deepEqual(notices.filter((n) => n.type === 'added_as_singer'), []);
});

Given("Bart's profile name is an e-mail address and so is the song title", async function (this: object) {
  const db = await seedDb();
  await db.query('UPDATE public.profiles SET full_name = $2 WHERE id = $1', [await profileIdByEmail(OWNER_EMAIL), 'bart@example.org']);
  const id = await addRecording(this);
  await db.query(
    `UPDATE public.compositions c SET title = 'write to bart@example.org'
       FROM public.song_versions sv, public.user_recordings ur
      WHERE ur.id = $1 AND sv.id = ur.song_version_id AND c.id = sv.composition_id`,
    [id],
  );
});

When("Bart sets Ana as the singer of that song's recording", async function (this: object) {
  const s = getState(this);
  await setSinger(s.recordingIds[0], s.anaId!);
});

Then('the notification to Ana contains no e-mail address', async function (this: object) {
  const notices = await noticesFor(getState(this).anaId!);
  assert.equal(notices.length, 1);
  assert.ok(!JSON.stringify(notices[0].metadata).includes('@'), JSON.stringify(notices[0].metadata));
});

Given('Ana dismisses her notification', async function (this: object) {
  const db = await seedDb();
  await db.query('DELETE FROM public.notifications WHERE user_id = $1', [getState(this).anaId]);
});

When('Bart removes Ana and sets her again {int} times', async function (this: object, times: number) {
  const s = getState(this);
  for (let i = 0; i < times; i++) {
    await setSinger(s.recordingIds[0], null);
    await setSinger(s.recordingIds[0], s.anaId!);
  }
});

Then('Ana has no new notification', async function (this: object) {
  assert.deepEqual(await noticesFor(getState(this).anaId!), []);
});

// The scenario runs in one transaction, so "a day later" moves what was recorded into the past.
Given('more than a day has passed', async function (this: object) {
  const db = await seedDb();
  await db.query(`UPDATE public.singer_notice_log SET notified_at = notified_at - interval '25 hours' WHERE singer_id = $1`, [
    getState(this).anaId,
  ]);
});

Then('Ana has {int} notifications', async function (this: object, count: number) {
  assert.equal((await noticesFor(getState(this).anaId!)).length, count);
});

When('the server gives the credit back because the account is removed again', async function (this: object) {
  const db = await seedDb();
  await db.query('SELECT public.fn_restore_credited_recordings($1, $2)', [getState(this).anaId, ANA_EMAIL]);
});

Then('no record of that notification remains', async function (this: object) {
  const db = await seedDb();
  const { rows } = await db.query<{ n: number }>(
    `SELECT (SELECT count(*) FROM public.singer_notice_log WHERE singer_id = $1)::int
          + (SELECT count(*) FROM public.singer_notice_recordings WHERE singer_id = $1)::int AS n`,
    [getState(this).anaId],
  );
  assert.equal(rows[0].n, 0);
});

// ─── Only what the singer can open ───────────────────────────────────────────────

When('Bart sets Ana as the singer of a private recording', async function (this: object) {
  await setSinger(await addRecording(this, { published: false }), getState(this).anaId!);
});

When('Bart sets Ana as the singer of a recording of a private song', async function (this: object) {
  await setSinger(await addRecording(this, { song: false }), getState(this).anaId!);
});

// Published while the song was public; the recording's version then moved to a private song.
When('Bart sets Ana as the singer of a published recording whose song is private', async function (this: object) {
  const db = await seedDb();
  const id = await addRecording(this);
  const privateVersion = await createSong(false);
  await db.query(
    `UPDATE public.song_versions SET composition_id = (SELECT composition_id FROM public.song_versions WHERE id = $2)
      WHERE id = (SELECT song_version_id FROM public.user_recordings WHERE id = $1)`,
    [id, privateVersion],
  );
  await setSinger(id, getState(this).anaId!);
});

When('Bart picks Ana at once for a published recording and a private one', async function (this: object) {
  const open = await addRecording(this);
  const hidden = await addRecording(this, { published: false });
  await asOwner('UPDATE public.user_recordings SET singer_profile_id = $2 WHERE id = ANY($1)', [
    [open, hidden],
    getState(this).anaId,
  ]);
});

// A share sends its own notification; these steps look at the one about being the singer.
async function singerNoticesFor(userId: string): Promise<Notice[]> {
  return (await noticesFor(userId)).filter((n) => n.type === 'added_as_singer');
}

Then('Ana has one notification about {int} recording, naming its song', async function (this: object, count: number) {
  const notices = await singerNoticesFor(getState(this).anaId!);
  assert.equal(notices.length, 1);
  assert.equal(notices[0].metadata.recording_count, count);
  assert.equal(notices[0].metadata.song_title, SONG_TITLE);
});

Then("what the notification counts is what Ana's profile page lists", async function (this: object) {
  const anaId = getState(this).anaId!;
  const listed = await queryAsUser<{ id: string }>(anaId, 'SELECT id FROM public.user_recordings WHERE singer_profile_id = $1', [anaId]);
  const counted = (await noticesFor(anaId)).reduce((sum, n) => sum + (n.metadata.recording_count ?? 0), 0);
  assert.equal(counted, listed.length);
});

Given('Bart already set Ana as the singer of a private recording', async function (this: object) {
  await setSinger(await addRecording(this, { published: false }), getState(this).anaId!);
});

Given('Bart credited {string} on {int} private recordings', async function (this: object, email: string, count: number) {
  const db = await seedDb();
  for (let i = 0; i < count; i++) {
    const id = await addRecording(this, { published: false });
    await db.query(`UPDATE public.user_recordings SET singer_name = 'Ana', singer_email = $2 WHERE id = $1`, [id, email]);
  }
});

Then('both recordings are linked to Ana', async function (this: object) {
  const db = await seedDb();
  const s = getState(this);
  const { rows } = await db.query<{ n: number }>(
    'SELECT count(*)::int AS n FROM public.user_recordings WHERE id = ANY($1) AND singer_profile_id = $2',
    [s.recordingIds, s.anaId],
  );
  assert.equal(rows[0].n, 2);
});

async function shareWithAna(world: object, recordingId: string): Promise<void> {
  await asOwner('INSERT INTO public.recording_shares (recording_id, shared_with_user_id) VALUES ($1, $2)', [
    recordingId,
    getState(world).anaId,
  ]);
}

When('Bart sets Ana as the singer of a private recording that is shared with her', async function (this: object) {
  const id = await addRecording(this, { published: false });
  await shareWithAna(this, id);
  await setSinger(id, getState(this).anaId!);
});

When('Bart sets Ana as the singer of a recording of a private song that is shared with her', async function (this: object) {
  const id = await addRecording(this, { song: false });
  await shareWithAna(this, id);
  await setSinger(id, getState(this).anaId!);
});

Then('the notification does not name the song', async function (this: object) {
  const added = await singerNoticesFor(getState(this).anaId!);
  assert.equal(added.length, 1);
  assert.equal(added[0].metadata.song_title, undefined);
});

// ─── Publishing ──────────────────────────────────────────────────────────────────

async function publish(recordingIds: string[]): Promise<void> {
  await asOwner(
    'UPDATE public.user_recordings SET is_public = true, singer_consent_confirmed = true WHERE id = ANY($1)',
    [recordingIds],
  );
}

async function linkPrivate(world: object): Promise<string> {
  const id = await addRecording(world, { published: false });
  await setSinger(id, getState(world).anaId!);
  return id;
}

Given('Bart already set Ana as the singer of {int} private recordings', async function (this: object, count: number) {
  for (let i = 0; i < count; i++) await linkPrivate(this);
});

Given('Bart published a private recording of which Ana is the singer', async function (this: object) {
  await publish([await linkPrivate(this)]);
});

When('Bart publishes that recording', async function (this: object) {
  await publish([getState(this).recordingIds[0]]);
});

When('Bart publishes those recordings at once', async function (this: object) {
  await publish(getState(this).recordingIds);
});

When('Bart sets Ana as the singer of a private recording and publishes it in one save', async function (this: object) {
  const id = await addRecording(this, { published: false });
  await asOwner(
    'UPDATE public.user_recordings SET singer_profile_id = $2, is_public = true, singer_consent_confirmed = true WHERE id = $1',
    [id, getState(this).anaId],
  );
});

When('Bart makes that recording private and publishes it again', async function (this: object) {
  const id = getState(this).recordingIds[0];
  await asOwner('UPDATE public.user_recordings SET is_public = false WHERE id = $1', [id]);
  await publish([id]);
});

When('Bart shares that recording with Ana', async function (this: object) {
  await shareWithAna(this, getState(this).recordingIds[0]);
});

Then('Ana has only the notification about the share', async function (this: object) {
  const notices = await noticesFor(getState(this).anaId!);
  assert.deepEqual(notices.map((n) => n.type), ['recording_shared']);
});
