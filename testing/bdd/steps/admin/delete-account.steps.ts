import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import type { QueryResultRow } from 'pg';
import type { SongBddWorld } from '../../support/world';
import { profileIdByEmail, seedDb } from '../../support/db';

/**
 * Steps for testing/bdd/features/admin/delete-account.feature (Story 3.6.14, #912): the database functions, called
 * as the real database roles inside the scenario's rolled-back transaction.
 */

const EMAILS = {
  admin: 'admin@sfs.example',
  musician: 'expert@sfs.example',
  member: 'member@sfs.example',
  gatekeeper: 'gatekeeper@sfs.example',
} as const;
type Account = keyof typeof EMAILS;

interface State {
  /** Ids looked up before the account is gone. */
  ids: Partial<Record<Account, string>>;
  hint?: string | null;
  songId?: string;
  versionId?: string;
  recordingId?: string;
  playlists: Record<string, string>;
}

const states = new WeakMap<object, State>();

function state(world: SongBddWorld): State {
  let s = states.get(world);
  if (!s) {
    s = { ids: {}, playlists: {} };
    states.set(world, s);
  }
  return s;
}

async function idOf(world: SongBddWorld, who: Account): Promise<string> {
  const { ids } = state(world);
  return (ids[who] ??= await profileIdByEmail(EMAILS[who]));
}

/** As the database owner, a trusted context. */
async function asOwner<T extends QueryResultRow>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await (await seedDb()).query<T>(sql, params)).rows;
}

/** Runs `sql` as `who` and keeps its effect. The `hint` of a refusal is stored; an error without one is thrown. */
async function callAs(world: SongBddWorld, who: Account | 'service', sql: string, params: unknown[]): Promise<void> {
  const db = await seedDb();
  const claims = who === 'service'
    ? { role: 'service_role' }
    : { sub: await idOf(world, who), role: 'authenticated' };
  state(world).hint = null;
  await db.query('SAVEPOINT deletion_call');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify(claims)]);
    await db.query(`SET LOCAL ROLE ${who === 'service' ? 'service_role' : 'authenticated'}`);
    await db.query(sql, params);
  } catch (error) {
    await db.query('ROLLBACK TO SAVEPOINT deletion_call');
    const { hint } = error as { hint?: string };
    if (!hint) throw error;
    state(world).hint = hint;
  }
  await db.query('RESET ROLE');
  await db.query(`SELECT set_config('request.jwt.claims', '', true)`);
}

const REQUEST_SQL = 'SELECT public.fn_request_account_deletion($1, $2)';

When(
  /^the (admin|gatekeeper|musician) asks to delete the account of the member$/,
  async function (this: SongBddWorld, who: Account) {
    await callAs(this, who, REQUEST_SQL, [await idOf(this, 'member'), EMAILS.member]);
  },
);

When(/^the (admin|member) asks to delete their own account$/, async function (this: SongBddWorld, who: Account) {
  await callAs(this, who, REQUEST_SQL, [await idOf(this, who), EMAILS[who]]);
});

When('the admin asks to delete the account of the member but types another address', async function (this: SongBddWorld) {
  await callAs(this, 'admin', REQUEST_SQL, [await idOf(this, 'member'), EMAILS.musician]);
});

Given(
  /^the (admin|member|gatekeeper) asked (\d+) days ago to delete the account of the member$/,
  async function (this: SongBddWorld, who: Account, days: string) {
    await callAs(this, who, REQUEST_SQL, [await idOf(this, 'member'), EMAILS.member]);
    assert.equal(state(this).hint, null);
    await asOwner(
      `UPDATE public.account_deletions
          SET requested_at = requested_at - make_interval(days => $2), delete_after = delete_after - make_interval(days => $2)
        WHERE user_id = $1`,
      [await idOf(this, 'member'), Number(days)],
    );
  },
);

async function statusOfMember(world: SongBddWorld): Promise<string> {
  const [row] = await asOwner<{ status: string }>('SELECT status FROM public.profiles WHERE id = $1', [
    await idOf(world, 'member'),
  ]);
  return row.status;
}

Then('the account of the member is blocked', async function (this: SongBddWorld) {
  assert.equal(state(this).hint, null);
  assert.equal(await statusOfMember(this), 'suspended');
});

Then('the account of the member is not blocked', async function (this: SongBddWorld) {
  assert.equal(await statusOfMember(this), 'active');
});

Then('it will be deleted in {int} days', async function (this: SongBddWorld, days: number) {
  const rows = await asOwner<{ days: number }>(
    `SELECT (extract(epoch FROM delete_after - now()) / 86400)::float8 AS days FROM public.account_deletions WHERE user_id = $1`,
    [await idOf(this, 'member')],
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].days, days);
});

Then('the request is refused with {string}', function (this: SongBddWorld, hint: string) {
  assert.equal(state(this).hint, hint);
});

// ── Undo ──

Given('the member was suspended for {string}', async function (this: SongBddWorld, reason: string) {
  await callAs(this, 'admin', 'SELECT public.fn_admin_set_user_suspension($1, true, $2)', [
    await idOf(this, 'member'),
    reason,
  ]);
  assert.equal(state(this).hint, null);
});

Given('the server has started to delete the member', async function (this: SongBddWorld) {
  await asOwner('UPDATE public.account_deletions SET started_at = now() WHERE user_id = $1', [await idOf(this, 'member')]);
});

When(/^the (admin|gatekeeper|server) undoes the deletion of the member$/, async function (this: SongBddWorld, who: Account | 'server') {
  await callAs(this, who === 'server' ? 'service' : who, 'SELECT public.fn_cancel_account_deletion($1)', [await idOf(this, 'member')]);
});

Then('the history says that the member undid it', async function (this: SongBddWorld) {
  const id = await idOf(this, 'member');
  const rows = await asOwner(
    `SELECT actor_id FROM public.admin_audit_log WHERE target_user_id = $1 AND action = 'account_deletion_cancelled'`,
    [id],
  );
  assert.deepEqual(rows, [{ actor_id: id }]);
});

When('the admin reactivates the member instead', async function (this: SongBddWorld) {
  await callAs(this, 'admin', 'SELECT public.fn_admin_set_user_suspension($1, false)', [await idOf(this, 'member')]);
});

async function suspensionOfMember(world: SongBddWorld) {
  const [row] = await asOwner('SELECT status, suspended_at, suspended_by, suspension_reason FROM public.profiles WHERE id = $1', [
    await idOf(world, 'member'),
  ]);
  return row;
}

Then('the account of the member is active again', async function (this: SongBddWorld) {
  assert.equal(state(this).hint, null);
  assert.deepEqual(await suspensionOfMember(this), {
    status: 'active',
    suspended_at: null,
    suspended_by: null,
    suspension_reason: null,
  });
});

Then('the member is suspended for {string}', async function (this: SongBddWorld, reason: string) {
  assert.equal(state(this).hint, null);
  const row = await suspensionOfMember(this);
  assert.equal(row.status, 'suspended');
  assert.equal(row.suspension_reason, reason);
});

Then('no deletion is planned for the member', async function (this: SongBddWorld) {
  const rows = await asOwner('SELECT 1 FROM public.account_deletions WHERE user_id = $1', [await idOf(this, 'member')]);
  assert.equal(rows.length, 0);
});

// ── The final deletion ──

When('the server deletes the accounts that are due', async function (this: SongBddWorld) {
  await idOf(this, 'member');
  await callAs(
    this,
    'service',
    'SELECT public.fn_finish_account_deletion(d.user_id) FROM public.fn_start_due_account_deletions() AS d(user_id)',
    [],
  );
  assert.equal(state(this).hint, null);
});

async function memberRows(world: SongBddWorld): Promise<{ profiles: number; users: number }> {
  const [row] = await asOwner<{ profiles: number; users: number }>(
    `SELECT (SELECT count(*)::int FROM public.profiles WHERE id = $1) AS profiles,
            (SELECT count(*)::int FROM auth.users WHERE id = $1) AS users`,
    [await idOf(world, 'member')],
  );
  return row;
}

Then('the account of the member still exists', async function (this: SongBddWorld) {
  assert.deepEqual(await memberRows(this), { profiles: 1, users: 1 });
});

Then('the account of the member no longer exists', async function (this: SongBddWorld) {
  assert.deepEqual(await memberRows(this), { profiles: 0, users: 0 });
});

Then('a new account can use the same address', async function () {
  await asOwner(
    `INSERT INTO auth.users (id, instance_id, aud, role, email)
     VALUES (gen_random_uuid(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', $1)`,
    [EMAILS.member],
  );
  const rows = await asOwner('SELECT status FROM public.profiles WHERE email = $1', [EMAILS.member]);
  assert.deepEqual(rows, [{ status: 'active' }]);
});

Given('the member added a song with a version', async function (this: SongBddWorld) {
  const s = state(this);
  const member = await idOf(this, 'member');
  const [song] = await asOwner<{ id: string }>(
    `INSERT INTO public.compositions (title, owner_id, is_public) VALUES ('Deletion song', $1, true) RETURNING id`,
    [member],
  );
  const [version] = await asOwner<{ id: string }>(
    `INSERT INTO public.song_versions (composition_id, content_chordpro, contributor_id) VALUES ($1, 'La la', $2) RETURNING id`,
    [song.id, member],
  );
  s.songId = song.id;
  s.versionId = version.id;
});

Then('the song and its version still exist without a contributor', async function (this: SongBddWorld) {
  const rows = await asOwner(
    `SELECT c.owner_id, c.is_public, c.edited_in_app, v.contributor_id, v.content_chordpro
       FROM public.compositions c JOIN public.song_versions v ON v.composition_id = c.id WHERE c.id = $1`,
    [state(this).songId],
  );
  assert.deepEqual(rows, [
    { owner_id: null, is_public: true, edited_in_app: false, contributor_id: null, content_chordpro: 'La la' },
  ]);
});

Then('the admin can still change the song', async function (this: SongBddWorld) {
  await callAs(this, 'admin', `UPDATE public.compositions SET title = 'Changed' WHERE id = $1`, [state(this).songId]);
  const rows = await asOwner('SELECT title FROM public.compositions WHERE id = $1', [state(this).songId]);
  assert.deepEqual(rows, [{ title: 'Changed' }]);
});

Given('the gatekeeper is an admin with a newer account than the admin', async function (this: SongBddWorld) {
  await asOwner(`UPDATE public.profiles SET role = 'admin', created_at = now() WHERE id = $1`, [await idOf(this, 'gatekeeper')]);
  await asOwner(`UPDATE public.profiles SET created_at = now() - interval '1 year' WHERE id = $1`, [await idOf(this, 'admin')]);
});

Given('the gatekeeper is no admin any more', async function (this: SongBddWorld) {
  await asOwner(`UPDATE public.profiles SET role = 'gatekeeper' WHERE id = $1`, [await idOf(this, 'gatekeeper')]);
});

Given(
  'the member has a public playlist {string} and a private playlist {string}',
  async function (this: SongBddWorld, publicTitle: string, privateTitle: string) {
    const rows = await asOwner<{ id: string; title: string }>(
      `INSERT INTO public.playlists (owner_id, title, is_public) VALUES ($1, $2, true), ($1, $3, false) RETURNING id, title`,
      [await idOf(this, 'member'), publicTitle, privateTitle],
    );
    for (const row of rows) state(this).playlists[row.title] = row.id;
  },
);

Then(/^the playlist "([^"]+)" belongs to the (admin|gatekeeper)$/, async function (this: SongBddWorld, title: string, who: Account) {
  const rows = await asOwner('SELECT owner_id, is_public FROM public.playlists WHERE id = $1', [state(this).playlists[title]]);
  assert.deepEqual(rows, [{ owner_id: await idOf(this, who), is_public: true }]);
});

Then(/^the (?:member's )?playlist "([^"]+)" no longer exists$/, async function (this: SongBddWorld, title: string) {
  const id = state(this).playlists[title];
  assert.ok(id);
  assert.equal((await asOwner('SELECT 1 FROM public.playlists WHERE id = $1', [id])).length, 0);
});

async function addRecording(world: SongBddWorld, owner: Account, singer: { id?: string; name?: string; email?: string }) {
  const id = await idOf(world, owner);
  const [row] = await asOwner<{ id: string }>(
    `INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path, is_public,
                                         singer_consent_confirmed, singer_profile_id, singer_name, singer_email, singer_can_listen)
     SELECT $1::uuid, sv.id, 'Take', ($1::uuid)::text || '/delete-account.webm', true, true, $2, $3, $4, true
       FROM public.song_versions sv JOIN public.compositions c ON c.id = sv.composition_id
      WHERE c.is_public ORDER BY sv.id LIMIT 1
     RETURNING id`,
    [id, singer.id ?? null, singer.name ?? null, singer.email ?? null],
  );
  state(world).recordingId = row.id;
}

Given('the member uploaded a public recording', async function (this: SongBddWorld) {
  await addRecording(this, 'member', {});
});

Given(
  /^the musician has a public recording with the member as singer through their (account|address)$/,
  async function (this: SongBddWorld, how: string) {
    await addRecording(this, 'musician', {
      name: 'The Member',
      ...(how === 'account' ? { id: await idOf(this, 'member') } : { email: ` ${EMAILS.member.toUpperCase()}` }),
    });
  },
);

Then('the recording no longer exists', async function (this: SongBddWorld) {
  assert.equal((await asOwner('SELECT 1 FROM public.user_recordings WHERE id = $1', [state(this).recordingId])).length, 0);
});

Then('the recording of the musician is private and names no singer', async function (this: SongBddWorld) {
  const rows = await asOwner(
    `SELECT user_id, recording_name, is_public, singer_consent_confirmed, singer_profile_id, singer_name, singer_email, singer_can_listen
       FROM public.user_recordings WHERE id = $1`,
    [state(this).recordingId],
  );
  assert.deepEqual(rows, [
    {
      user_id: await idOf(this, 'musician'),
      recording_name: 'Take',
      is_public: false,
      singer_consent_confirmed: false,
      singer_profile_id: null,
      singer_name: null,
      singer_email: null,
      singer_can_listen: false,
    },
  ]);
});

// ── Traces in logs and messages ──

Given('the audit log has the address of the member in an older entry', async function (this: SongBddWorld) {
  await asOwner(
    `INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details, created_at)
     VALUES ($1, $2, 'user_invited', jsonb_build_object('role', 'member', 'email', $3::text), now() - interval '1 year')`,
    [await idOf(this, 'admin'), await idOf(this, 'member'), EMAILS.member],
  );
});

Then(/^the last audit entry says that an account was deleted by the (admin|member)$/, async function (this: SongBddWorld, who: Account) {
  const rows = await asOwner(
    `SELECT actor_id, target_user_id, details FROM public.admin_audit_log WHERE action = 'account_deleted'`,
  );
  assert.deepEqual(rows, [
    {
      actor_id: who === 'admin' ? await idOf(this, 'admin') : null,
      target_user_id: null,
      details: { by_member: who === 'member' },
    },
  ]);
});

Then('no audit entry has the name, the address or the id of the member', async function (this: SongBddWorld) {
  const rows = await asOwner<{ entry: string }>('SELECT l::text AS entry FROM public.admin_audit_log l');
  assert.ok(rows.length >= 3, 'the older entries stay');
  for (const { entry } of rows) {
    assert.ok(!entry.includes(EMAILS.member), entry);
    assert.ok(!entry.includes(await idOf(this, 'member')), entry);
  }
});

Given('the musician has messages from the member', async function (this: SongBddWorld) {
  await asOwner(
    `INSERT INTO public.notifications (user_id, actor_id, type, metadata) VALUES
       ($1, $2, 'link_suggestion_accepted', '{"source_title": "A", "reviewer_name": "The Member"}'),
       ($1, $2, 'credited_singer_linked', '{"actor_name": "The Member"}')`,
    [await idOf(this, 'musician'), await idOf(this, 'member')],
  );
});

async function messagesOfMusician(world: SongBddWorld, type: string) {
  return asOwner('SELECT actor_id, metadata FROM public.notifications WHERE user_id = $1 AND type = $2', [
    await idOf(world, 'musician'),
    type,
  ]);
}

Then('the musician keeps the decision about their suggestion without a name', async function (this: SongBddWorld) {
  assert.deepEqual(await messagesOfMusician(this, 'link_suggestion_accepted'), [
    { actor_id: null, metadata: { source_title: 'A' } },
  ]);
});

Then('the musician no longer has the message that the member joined', async function (this: SongBddWorld) {
  assert.deepEqual(await messagesOfMusician(this, 'credited_singer_linked'), []);
});

Given('the sign-in log has entries of the member and of the musician', async function (this: SongBddWorld) {
  const member = await idOf(this, 'member');
  const musician = await idOf(this, 'musician');
  await asOwner('DELETE FROM auth.audit_log_entries');
  await asOwner(
    `INSERT INTO auth.audit_log_entries (id, payload, created_at)
     SELECT gen_random_uuid(), p::json, now() FROM unnest($1::text[]) AS p`,
    [[
      JSON.stringify({ action: 'login', actor_id: member, actor_username: EMAILS.member }),
      JSON.stringify({ action: 'user_modified', actor_id: '0', traits: { user_id: member, user_email: EMAILS.member } }),
      JSON.stringify({ action: 'login', actor_id: musician, actor_username: EMAILS.musician }),
    ]],
  );
});

Then('the sign-in log only has the entry of the musician', async function () {
  const rows = await asOwner(`SELECT payload->>'actor_username' AS who FROM auth.audit_log_entries`);
  assert.deepEqual(rows, [{ who: EMAILS.musician }]);
});

// ── Two addresses: changed in the sign-in service only ──

Given('the member signs in with {string} while the profile has an older address', async function (this: SongBddWorld, address: string) {
  const id = await idOf(this, 'member');
  await asOwner('UPDATE auth.users SET email = $2 WHERE id = $1', [id, address]);
  const [profile] = await asOwner<{ email: string }>('SELECT email FROM public.profiles WHERE id = $1', [id]);
  assert.equal(profile.email, EMAILS.member);
});

When('the member confirms the deletion of their own account with {string}', async function (this: SongBddWorld, address: string) {
  await callAs(this, 'member', REQUEST_SQL, [await idOf(this, 'member'), address]);
});

Given('the musician has a public recording with {string} as the address of the singer', async function (this: SongBddWorld, email: string) {
  await addRecording(this, 'musician', { name: 'The Member', email });
});

Given('the sign-in log has a failed sign-in of {string}', async function (address: string) {
  await asOwner('INSERT INTO auth.audit_log_entries (id, payload, created_at) VALUES (gen_random_uuid(), $1::json, now())', [
    JSON.stringify({ action: 'login_failed', actor_username: address }),
  ]);
});

Then('the sign-in log does not have {string}', async function (address: string) {
  assert.deepEqual(await asOwner('SELECT payload FROM auth.audit_log_entries WHERE payload::text LIKE $1', [`%${address}%`]), []);
});
