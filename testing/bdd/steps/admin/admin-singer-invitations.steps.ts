import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { profileIdByEmail, seedDb } from '../../support/db';

// Story 3.6.13 (#887): @seed steps. The member who invites is the seeded member.

const INVITER_EMAIL = 'member@sfs.example';
const ADMIN_EMAIL = 'admin@sfs.example';
const SONG_TITLE = 'Singer Invitations Song';

interface ListRow {
  id: string;
  inviter_id: string;
  masked_email: string;
  song_title: string | null;
  status: string;
  joined: boolean;
}

interface State {
  invitationId?: string;
  list?: ListRow[];
  refusal?: { code?: string } | null;
  revealed?: string | null;
}

const state = new WeakMap<object, State>();
function getState(world: object): State {
  if (!state.has(world)) state.set(world, {});
  return state.get(world)!;
}

/** Only the invitations of the scenario count: earlier ones in the local database are out of the way (rolled back). */
async function invite(email: string, status: string): Promise<string> {
  const db = await seedDb();
  const inviter = await profileIdByEmail(INVITER_EMAIL);
  const [song, version, take, invitation] = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
  await db.query('INSERT INTO public.compositions (id, title, owner_id, is_public) VALUES ($1, $2, $3, true)', [song, SONG_TITLE, inviter]);
  await db.query(
    `INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
     VALUES ($1, $2, 'Main', '[Am]Test', $3)`,
    [version, song, inviter],
  );
  await db.query(
    `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, singer_name, singer_email)
     VALUES ($1, $2, $3, 'Take', $4, 'Singer', $5)`,
    [take, inviter, version, `${inviter}/bdd-${take}.webm`, email],
  );
  await db.query(
    `INSERT INTO public.singer_invitations (id, inviter_id, recording_id, email_norm, status, created_at)
     VALUES ($1, $2, $3, $4, $5, now() - interval '1 day')`,
    [invitation, inviter, take, email, status],
  );
  return invitation;
}

Given('a member invited {string} for a song', async function (this: object, email: string) {
  await (await seedDb()).query('DELETE FROM public.singer_invitations');
  getState(this).invitationId = await invite(email, 'sent');
});

Given('{string} signed up and confirmed the address afterwards', async function (email: string) {
  await (await seedDb()).query(
    `INSERT INTO auth.users (instance_id, id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
     VALUES ('00000000-0000-0000-0000-000000000000', $1, 'authenticated', 'authenticated', $2, now(), '{}', '{}', now(), now())`,
    [randomUUID(), email],
  );
});

Given('the invitations of a member ended as {string}', async function (statuses: string) {
  await (await seedDb()).query('DELETE FROM public.singer_invitations');
  for (const [i, status] of statuses.split(', ').entries()) await invite(`singer${i}@example.org`, status);
});

type Who = 'a guest' | 'a member' | 'a gatekeeper' | 'a suspended admin' | 'an admin with a personal access token' | 'an admin';

/** Runs a statement as that person and keeps what it wrote; a refusal is returned, not thrown. */
async function runAs<T extends Record<string, unknown>>(who: Who, sql: string, params: unknown[]): Promise<{ rows: T[] } | { error: { code?: string } }> {
  const db = await seedDb();
  const email = who === 'a member' ? INVITER_EMAIL : who === 'a gatekeeper' ? 'gatekeeper@sfs.example' : ADMIN_EMAIL;
  const sub = await profileIdByEmail(email);
  if (who === 'a suspended admin') {
    // The database keeps at least one active admin, so another account takes over first.
    await db.query(`UPDATE public.profiles SET role = 'admin' WHERE email = 'expert@sfs.example'`);
    await db.query(`UPDATE public.profiles SET status = 'suspended' WHERE id = $1`, [sub]);
  }
  const role = who === 'a guest' ? 'anon' : 'authenticated';
  const claims = { role, ...(who === 'a guest' ? {} : { sub }), ...(who === 'an admin with a personal access token' ? { sfs_pat: randomUUID() } : {}) };
  await db.query('SAVEPOINT run_as');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify(claims)]);
    await db.query(`SET LOCAL ROLE ${role}`);
    const { rows } = await db.query<T>(sql, params);
    await db.query('RESET ROLE');
    await db.query('RELEASE SAVEPOINT run_as');
    return { rows };
  } catch (error) {
    await db.query('ROLLBACK TO SAVEPOINT run_as');
    return { error: error as { code?: string } };
  }
}

async function askForList(world: object, who: Who, filter: string) {
  const result = await runAs<ListRow & Record<string, unknown>>(who, 'SELECT * FROM public.admin_list_singer_invitations($1, 50, 0)', [filter]);
  const s = getState(world);
  if ('rows' in result) s.list = result.rows;
  s.refusal = 'error' in result ? result.error : null;
  return result;
}

When('an admin asks for the singer invitations', async function (this: object) {
  const result = await askForList(this, 'an admin', 'all');
  if ('error' in result) throw result.error;
});

When('an admin asks for the singer invitations with the filter {string}', async function (this: object, filter: string) {
  const result = await askForList(this, 'an admin', filter);
  if ('error' in result) throw result.error;
});

When(
  /^(a guest|a member|a gatekeeper|a suspended admin|an admin with a personal access token) asks for the singer invitations$/,
  async function (this: object, who: Who) {
    await askForList(this, who, 'all');
  },
);

function onlyRow(world: object): ListRow {
  const { list } = getState(world);
  assert.equal(list?.length, 1);
  return list![0];
}

Then('the list shows that member, the song and the result {string}', async function (this: object, status: string) {
  const row = onlyRow(this);
  assert.equal(row.inviter_id, await profileIdByEmail(INVITER_EMAIL));
  assert.equal(row.song_title, SONG_TITLE);
  assert.equal(row.status, status);
  assert.equal(row.joined, false);
});

Then('the address is shown as {string}', function (this: object, masked: string) {
  assert.equal(onlyRow(this).masked_email, masked);
});

Then('the full address is nowhere in the list', function (this: object) {
  assert.ok(!JSON.stringify(getState(this).list).includes('singer@example.org'));
});

Then('the invitation says that the singer joined', function (this: object) {
  assert.equal(onlyRow(this).joined, true);
});

Then('the list only has the results {string}', function (this: object, statuses: string) {
  assert.deepEqual(getState(this).list?.map((r) => r.status).sort(), statuses.split(', '));
});

Then('the request for singer invitations is refused', function (this: object) {
  assert.equal(getState(this).refusal?.code, '42501');
});

When(
  /^(an admin|a guest|a member|a gatekeeper|a suspended admin|an admin with a personal access token) asks for the full address of that invitation$/,
  async function (this: object, who: Who) {
    const s = getState(this);
    const result = await runAs<{ email: string | null }>(who, 'SELECT public.admin_reveal_singer_invitation($1) AS email', [s.invitationId]);
    if ('error' in result && who === 'an admin') throw result.error;
    s.refusal = 'error' in result ? result.error : null;
    s.revealed = 'rows' in result ? result.rows[0].email : undefined;
  },
);

/** History entries about looking at an address, made in this scenario. */
async function history() {
  const { rows } = await (await seedDb()).query<{ actor_id: string; target_user_id: string; details: Record<string, unknown> }>(
    `SELECT actor_id, target_user_id, details FROM public.admin_audit_log
      WHERE action = 'singer_invitation_address_viewed' AND created_at = now()`,
  );
  return rows;
}

Then('the admin gets {string}', function (this: object, email: string) {
  assert.equal(getState(this).revealed, email);
});

Then('the history of the member who invited says that this admin looked at the address', async function (this: object) {
  assert.deepEqual(await history(), [
    {
      actor_id: await profileIdByEmail(ADMIN_EMAIL),
      target_user_id: await profileIdByEmail(INVITER_EMAIL),
      details: { invitation_id: getState(this).invitationId },
    },
  ]);
});

Then('the history does not contain the address', async function () {
  assert.ok(!JSON.stringify(await history()).includes('example.org'));
});

Then('nothing is added to the history', async function () {
  assert.deepEqual(await history(), []);
});
