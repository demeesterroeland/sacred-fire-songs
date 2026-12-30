import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { profileIdByEmail, queryAsUser, seedDb } from '../../support/db';
import { takeStatusPills } from '../../../../lib/songs/takeStatus';

// Story 3.6.7 (#674): the @seed steps of invite-credited-singer.feature, run against the real database.
// Bart (member@sfs.example) is "I"; Eva (expert@sfs.example) is the other owner.

const ME = 'member@sfs.example';
const OTHER = 'expert@sfs.example';
const INSTANCE = '00000000-0000-0000-0000-000000000000';

interface SeedState {
  takes: string[];
  invitationId?: string;
  outcomes: string[];
  member?: { id: string; email: string };
  other?: { take: string; outcome?: string };
  failedAttempts?: number;
  /** INVITE_PLUS_ALIASES_SEPARATELY on the server (#880). */
  separateAliases?: boolean;
}

const state = new WeakMap<object, SeedState>();
function getState(world: object): SeedState {
  if (!state.has(world)) state.set(world, { takes: [], outcomes: [] });
  return state.get(world)!;
}

async function songVersionId(): Promise<string> {
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>(
    'SELECT sv.id FROM public.song_versions sv JOIN public.compositions c ON c.id = sv.composition_id WHERE c.is_public ORDER BY sv.id LIMIT 1',
  );
  if (!rows[0]) throw new Error('No seeded song version. Run: npx supabase db reset');
  return rows[0].id;
}

async function addTake(ownerEmail: string, name: string | null, email: string | null): Promise<string> {
  const owner = await profileIdByEmail(ownerEmail);
  const db = await seedDb();
  const id = randomUUID();
  await db.query(
    `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_name, singer_email, singer_can_listen)
     VALUES ($1, $2, $3, 'Take', $4, $5, $6, true)`,
    [id, owner, await songVersionId(), `${owner}/bdd-${id}.webm`, name, email],
  );
  return id;
}

/**
 * The app's decision, as trusted server code runs it. Called directly (these steps write, and the role
 * helpers roll their work back); who may execute the functions is checked in the pgTAP file.
 */
async function decide(ownerEmail: string, take: string, canSend = true, separateAliases = false): Promise<{ outcome: string; invitation_id?: string }> {
  const owner = await profileIdByEmail(ownerEmail);
  const db = await seedDb();
  const { rows } = await db.query<{ res: { outcome: string; invitation_id?: string } }>(
    'SELECT public.fn_process_singer_invite($1, $2, $3, $4) AS res',
    [owner, take, canSend, separateAliases],
  );
  return rows[0].res;
}

async function finish(invitationId: string, sent: boolean) {
  const db = await seedDb();
  await db.query('SELECT public.fn_finish_singer_invite($1, $2)', [invitationId, sent]);
}

async function ownerPills(takeId: string) {
  const owner = await profileIdByEmail(ME);
  const rows = await queryAsUser<{ singer_profile_id: string | null; singer_name: string | null }>(
    owner,
    'SELECT singer_profile_id, singer_name FROM public.user_recordings WHERE id = $1',
    [takeId],
  );
  assert.equal(rows.length, 1);
  const invited = await queryAsUser<{ recording_id: string }>(owner, 'SELECT recording_id FROM public.own_recording_singer_invited($1)', [[takeId]]);
  return takeStatusPills({
    is_owner: true,
    is_public: false,
    singer_profile_id: rows[0].singer_profile_id,
    singer_name: rows[0].singer_name,
    singer_invited: invited.length > 0,
  } as Parameters<typeof takeStatusPills>[0]);
}

async function createMember(email: string): Promise<string> {
  const db = await seedDb();
  const id = randomUUID();
  await db.query(
    `INSERT INTO auth.users (id, instance_id, aud, role, email, email_confirmed_at, created_at, updated_at)
     VALUES ($1, $2, 'authenticated', 'authenticated', $3, now(), now(), now())`,
    [id, INSTANCE, email],
  );
  return id;
}

// ─── Givens ─────────────────────────────────────────────────────────────────────

Given('I own a recording credited to {string} with the e-mail {string}', async function (this: object, name: string, email: string) {
  getState(this).takes.push(await addTake(ME, name, email));
});

Given('I own a recording credited to {string} without an e-mail address', async function (this: object, name: string) {
  getState(this).takes.push(await addTake(ME, name, null));
});

Given('{string} belongs to a confirmed member', async function (this: object, email: string) {
  getState(this).member = { id: await createMember(email), email };
});

Given('another owner was sent an invitation to {string} {int} days ago', async function (this: object, email: string, days: number) {
  const take = await addTake(OTHER, 'Ana', email);
  const result = await decide(OTHER, take);
  assert.equal(result.outcome, 'reserved');
  await finish(result.invitation_id!, true);
  const db = await seedDb();
  await db.query(
    `UPDATE public.singer_invitations SET created_at = now() - make_interval(days => $2), finished_at = now() - make_interval(days => $2) WHERE id = $1`,
    [result.invitation_id, days],
  );
});

Given('the server counts + aliases as different addresses', function (this: object) {
  getState(this).separateAliases = true;
});

Given('the invitation for that address is reserved and then failed', async function (this: object) {
  const s = getState(this);
  const result = await decide(ME, s.takes[0]);
  assert.equal(result.outcome, 'reserved');
  await finish(result.invitation_id!, false);
  s.failedAttempts = 1;
});

Given('I own 6 recordings credited to 6 different addresses and the sixth is a member\'s address', async function (this: object) {
  const s = getState(this);
  for (let i = 1; i <= 5; i++) s.takes.push(await addTake(ME, `Singer ${i}`, `guest${i}@sfs.example`));
  s.member = { id: await createMember('sixth.member@sfs.example'), email: 'sixth.member@sfs.example' };
  s.takes.push(await addTake(ME, 'Singer 6', s.member.email));
});

Given('my take is shared with another member', async function (this: object) {
  const s = getState(this);
  const db = await seedDb();
  await db.query('INSERT INTO public.recording_shares (recording_id, shared_with_user_id) VALUES ($1, $2)', [s.takes[0], await profileIdByEmail(OTHER)]);
});

// ─── Whens ──────────────────────────────────────────────────────────────────────

Given('the invitation for that address is reserved and then sent', async function (this: object) {
  const s = getState(this);
  const result = await decide(ME, s.takes[0]);
  assert.equal(result.outcome, 'reserved');
  await finish(result.invitation_id!, true);
});

When('the invitation for that address is reserved', async function (this: object) {
  const s = getState(this);
  const result = await decide(ME, s.takes[0]);
  assert.equal(result.outcome, 'reserved');
  s.invitationId = result.invitation_id;
});

Given('the invitation for that address is reserved and the outcome is never recorded', async function (this: object) {
  const s = getState(this);
  const result = await decide(ME, s.takes[0]);
  assert.equal(result.outcome, 'reserved');
});

Given('the app decided about an invitation for that take', async function (this: object) {
  const s = getState(this);
  await decide(ME, s.takes[0]);
});

Given('I removed the singer and credited {string} with the e-mail {string} again', async function (this: object, name: string, email: string) {
  const s = getState(this);
  const db = await seedDb();
  await db.query('UPDATE public.user_recordings SET singer_profile_id = NULL, singer_name = $2, singer_email = $3 WHERE id = $1', [s.takes[0], name, email]);
});

When('that member deletes their account', async function (this: object) {
  const db = await seedDb();
  await db.query('DELETE FROM auth.users WHERE id = $1', [getState(this).member!.id]);
});

When('the app decides about an invitation for that take', async function (this: object) {
  const s = getState(this);
  s.outcomes.push((await decide(ME, s.takes[0], true, s.separateAliases)).outcome);
});

When('the app decides about all six', async function (this: object) {
  const s = getState(this);
  for (const take of s.takes) s.outcomes.push((await decide(ME, take)).outcome);
});

When('another owner credits {string} and the app decides about an invitation', async function (this: object, email: string) {
  const s = getState(this);
  const take = await addTake(OTHER, 'Ana', email);
  s.other = { take, outcome: (await decide(OTHER, take)).outcome };
});

When('{string} signs up and confirms the address', async function (this: object, email: string) {
  const db = await seedDb();
  const id = randomUUID();
  await db.query(
    `INSERT INTO auth.users (id, instance_id, aud, role, email, created_at, updated_at)
     VALUES ($1, $2, 'authenticated', 'authenticated', $3, now(), now())`,
    [id, INSTANCE, email],
  );
  await db.query('UPDATE auth.users SET email_confirmed_at = now() WHERE id = $1', [id]);
  getState(this).member = { id, email };
});

When('that member opens the take', function (this: object) {
  // The check is in the Then step: it reads the take as that member.
  assert.ok(getState(this).takes.length > 0);
});

// ─── Thens ──────────────────────────────────────────────────────────────────────

Then('my take shows {string}', async function (this: object, text: string) {
  const pills = await ownerPills(getState(this).takes[0]);
  const expected = { 'Pending invite': 'pending', 'Singer has no account': 'unlinked' }[text];
  assert.ok(expected, `unknown status ${text}`);
  assert.deepEqual(pills.map((p) => p.kind), [expected]);
});

Then('no invitation is recorded', async function (this: object) {
  assert.deepEqual(getState(this).outcomes, ['none']);
  const db = await seedDb();
  const { rows } = await db.query<{ n: number }>('SELECT count(*)::int AS n FROM public.singer_invitations WHERE recording_id = $1', [getState(this).takes[0]]);
  assert.equal(rows[0].n, 0);
});

Then("the recording is linked to that member's profile", async function (this: object) {
  const s = getState(this);
  const db = await seedDb();
  const { rows } = await db.query<{ singer_profile_id: string | null; singer_email: string | null }>(
    'SELECT singer_profile_id, singer_email FROM public.user_recordings WHERE id = $1',
    [s.takes[0]],
  );
  assert.equal(rows[0].singer_profile_id, s.member!.id);
  assert.equal(rows[0].singer_email, null);
});

Then('no invitation is recorded as reserved or sent', async function (this: object) {
  const db = await seedDb();
  const { rows } = await db.query<{ n: number }>(
    `SELECT count(*)::int AS n FROM public.singer_invitations i
      WHERE i.inviter_id = $1 AND i.status IN ('reserved', 'sent')`,
    [await profileIdByEmail(ME)],
  );
  assert.equal(rows[0].n, 0);
});

Then('the recording still credits {string}', async function (this: object, name: string) {
  const db = await seedDb();
  const { rows } = await db.query<{ singer_name: string | null }>('SELECT singer_name FROM public.user_recordings WHERE id = $1', [getState(this).takes[0]]);
  assert.equal(rows[0].singer_name, name);
});

Then('an invitation is reserved for that take', function (this: object) {
  assert.deepEqual(getState(this).outcomes, ['reserved']);
});

Then('no invitation is reserved for that other owner', function (this: object) {
  assert.equal(getState(this).other?.outcome, 'suppressed');
});

Then('the record of invitations holds nothing about {string}', async function (this: object, address: string) {
  const db = await seedDb();
  const { rows } = await db.query<{ n: number }>('SELECT count(*)::int AS n FROM public.singer_invitations WHERE email_key = $1', [address]);
  assert.equal(rows[0].n, 0);
});

Then('an invitation is reserved for that other owner', function (this: object) {
  assert.equal(getState(this).other?.outcome, 'reserved');
});

Then('the failed attempt counts toward my {int} of the day', async function (this: object, limit: number) {
  const s = getState(this);
  // Four more lookups fit; the fifth after the failed one is refused.
  const outcomes: string[] = [];
  for (let i = 1; i <= limit; i++) outcomes.push((await decide(ME, await addTake(ME, `Extra ${i}`, `extra${i}@sfs.example`))).outcome);
  assert.deepEqual(outcomes.slice(0, limit - 1).every((o) => o === 'reserved'), true, outcomes.join(', '));
  assert.equal(outcomes[limit - 1], 'limit');
  assert.equal(s.failedAttempts, 1);
});

Then('the first 5 are handled and the sixth is refused', function (this: object) {
  const o = getState(this).outcomes;
  assert.deepEqual(o.slice(0, 5), ['reserved', 'reserved', 'reserved', 'reserved', 'reserved']);
  assert.equal(o[5], 'limit');
});

Then('the member of the sixth address is not linked', async function (this: object) {
  const s = getState(this);
  const db = await seedDb();
  const { rows } = await db.query<{ singer_profile_id: string | null }>('SELECT singer_profile_id FROM public.user_recordings WHERE id = $1', [s.takes[5]]);
  assert.equal(rows[0].singer_profile_id, null);
});

Then('I cannot read the record of invitations', async function (this: object) {
  const owner = await profileIdByEmail(ME);
  await assert.rejects(() => queryAsUser(owner, 'SELECT * FROM public.singer_invitations'), /permission denied/);
});

Then("the recording shows Ana's profile as the singer", async function (this: object) {
  const s = getState(this);
  const db = await seedDb();
  const { rows } = await db.query<{ singer_profile_id: string | null }>('SELECT singer_profile_id FROM public.user_recordings WHERE id = $1', [s.takes[0]]);
  assert.equal(rows[0].singer_profile_id, s.member!.id);
});

Then('they do not see {string}', async function (this: object, address: string) {
  const s = getState(this);
  const other = await profileIdByEmail(OTHER);
  // The column is not selectable at all for another member ...
  await assert.rejects(() => queryAsUser(other, 'SELECT singer_email FROM public.user_recordings WHERE id = $1', [s.takes[0]]), /permission denied/);
  // ... and no readable column carries it.
  const rows = await queryAsUser<Record<string, unknown>>(
    other,
    `SELECT id, user_id, recording_name, singer_name, singer_profile_id FROM public.user_recordings WHERE id = $1`,
    [s.takes[0]],
  );
  assert.equal(rows.length, 1, 'the shared take is readable');
  assert.ok(!JSON.stringify(rows).includes(address));
  // ... and the owner-only function answers nothing to someone else.
  const viaFunction = await queryAsUser(other, 'SELECT * FROM public.own_recording_singer_emails($1)', [[s.takes[0]]]);
  assert.deepEqual(viaFunction, []);
});
