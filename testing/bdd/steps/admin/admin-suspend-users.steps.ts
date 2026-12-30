import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import type { QueryResultRow } from 'pg';
import {
  SUSPENDED_BAN_DURATION,
  reactivateUser,
  suspendUser,
  type SuspensionDeps,
  type SuspensionResult,
} from '@/lib/admin/userSuspension';
import * as suspendedAccount from '@/lib/auth/suspendedAccount';
import { AUTH_COOKIE_NAME, isAuthCookieName } from '@/lib/auth/suspendedAccount';
import type { SongBddWorld } from '../../support/world';
import { profileIdByEmail, queryAsAnon, queryAsUser, seedDb } from '../../support/db';

/**
 * Steps for testing/bdd/features/admin/admin-suspend-users.feature (Story 3.6.3, #276).
 *
 * @unit scenarios drive lib/admin/userSuspension.ts with in-memory doubles for the database function
 * and the Auth ban. @seed scenarios run SQL against the local Supabase database as the real database
 * roles inside the scenario's rolled-back transaction. `writeAs` keeps the write for later steps
 * (unlike queryAsUser) and captures the database error instead of aborting the scenario.
 */

const MEMBER_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

const EMAILS: Record<string, string> = {
  admin: 'admin@sfs.example',
  musician: 'expert@sfs.example',
  member: 'member@sfs.example',
  gatekeeper: 'gatekeeper@sfs.example',
};

interface DbFailure {
  code?: string;
  message: string;
  hint?: string;
}

interface SuspendBddState {
  // @unit doubles
  rpcCalls: Array<{ name: string; args: Record<string, unknown> }>;
  banCalls: Array<{ id: string; attrs: Record<string, unknown> }>;
  banFails: boolean;
  noSecretKey: boolean;
  result?: SuspensionResult;
  // @seed
  failure?: DbFailure | null;
  rowCount?: number | null;
  playlistId?: string;
  previousSuspension?: SuspensionSnapshot;
}

interface SuspensionSnapshot extends QueryResultRow {
  suspended_at: string | null;
  suspended_by: string | null;
  suspension_reason: string | null;
}

const states = new WeakMap<object, SuspendBddState>();

function state(world: SongBddWorld): SuspendBddState {
  let s = states.get(world);
  if (!s) {
    s = { rpcCalls: [], banCalls: [], banFails: false, noSecretKey: false };
    states.set(world, s);
  }
  return s;
}

// ---------------------------------------------------------------------------
// @unit: the suspension core against doubles
// ---------------------------------------------------------------------------

function deps(world: SongBddWorld): SuspensionDeps {
  const s = state(world);
  return {
    targetId: MEMBER_ID,
    userClient: {
      rpc: async (name: string, args: Record<string, unknown>) => {
        s.rpcCalls.push({ name, args });
        return { data: null, error: null };
      },
    } as unknown as SuspensionDeps['userClient'],
    adminClient: s.noSecretKey
      ? null
      : ({
          // Reactivation links the recordings that credit the address (Story 3.6.12).
          rpc: async () => ({ data: 0, error: null }),
          auth: {
            admin: {
              updateUserById: async (id: string, attrs: Record<string, unknown>) => {
                s.banCalls.push({ id, attrs });
                return { error: s.banFails ? { message: 'ban refused' } : null };
              },
            },
          },
        } as unknown as SuspensionDeps['adminClient']),
  };
}

Given('the server has no secret key configured', function (this: SongBddWorld) {
  state(this).noSecretKey = true;
});

Given('the authentication service refuses to ban', function (this: SongBddWorld) {
  state(this).banFails = true;
});

When('the admin suspends the member with the reason {string}', async function (this: SongBddWorld, reason: string) {
  const errorSpy = console.error;
  console.error = () => {};
  try {
    state(this).result = await suspendUser({ ...deps(this), reason });
  } finally {
    console.error = errorSpy;
  }
});

When('the admin reactivates the member', async function (this: SongBddWorld) {
  state(this).result = await reactivateUser(deps(this));
});

Then('the suspension succeeds', function (this: SongBddWorld) {
  assert.deepEqual(state(this).result, { ok: true });
});

Then('the suspension is refused with {string}', function (this: SongBddWorld, code: string) {
  assert.deepEqual(state(this).result, { ok: false, code });
});

Then(
  'the database function was asked to suspend the member with the reason {string}',
  function (this: SongBddWorld, reason: string) {
    assert.deepEqual(state(this).rpcCalls[0], {
      name: 'fn_admin_set_user_suspension',
      args: { p_target: MEMBER_ID, p_suspend: true, p_reason: reason },
    });
  },
);

Then('the member is banned in the authentication service', function (this: SongBddWorld) {
  assert.deepEqual(state(this).banCalls, [{ id: MEMBER_ID, attrs: { ban_duration: SUSPENDED_BAN_DURATION } }]);
});

Then("the member's ban is lifted in the authentication service", function (this: SongBddWorld) {
  assert.deepEqual(state(this).banCalls, [{ id: MEMBER_ID, attrs: { ban_duration: 'none' } }]);
});

Then('nothing was changed in the database or the authentication service', function (this: SongBddWorld) {
  assert.deepEqual(state(this).rpcCalls, []);
  assert.deepEqual(state(this).banCalls, []);
});

Then('the database was asked to reactivate the member again', function (this: SongBddWorld) {
  const calls = state(this).rpcCalls;
  assert.equal(calls.length, 2);
  assert.equal(calls[1].args.p_target, MEMBER_ID);
  assert.equal(calls[1].args.p_suspend, false);
});

// ---------------------------------------------------------------------------
// @seed: the database
// ---------------------------------------------------------------------------

type Account = 'admin' | 'member' | 'gatekeeper' | 'musician';

async function idOf(account: string): Promise<string> {
  const email = EMAILS[account];
  assert.ok(email, `Unknown account ${account}`);
  return profileIdByEmail(email);
}

/** Runs `sql` as `who` and keeps its effect; a database error is stored, not thrown. */
async function writeAs<T extends QueryResultRow>(
  world: SongBddWorld,
  who: Account | 'service',
  sql: string,
  params: unknown[] = [],
): Promise<T[]> {
  const s = state(world);
  const db = await seedDb();
  s.failure = null;
  s.rowCount = null;
  await db.query('SAVEPOINT suspend_write');
  try {
    if (who === 'service') {
      await db.query('SET LOCAL ROLE service_role');
    } else {
      await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [
        JSON.stringify({ sub: await idOf(who), role: 'authenticated' }),
      ]);
      await db.query('SET LOCAL ROLE authenticated');
    }
    const result = await db.query<T>(sql, params);
    s.rowCount = result.rowCount;
    await db.query('RESET ROLE');
    await db.query(`SELECT set_config('request.jwt.claims', '', true)`);
    await db.query('RELEASE SAVEPOINT suspend_write');
    return result.rows;
  } catch (error) {
    const e = error as { code?: string; message: string; hint?: string };
    s.failure = { code: e.code, message: e.message, hint: e.hint };
    await db.query('ROLLBACK TO SAVEPOINT suspend_write');
    await db.query('RELEASE SAVEPOINT suspend_write');
    await db.query('RESET ROLE');
    return [];
  }
}

async function profileOf(account: string) {
  const db = await seedDb();
  const { rows } = await db.query<{
    status: string;
    suspended_at: Date | null;
    suspended_by: string | null;
    suspension_reason: string | null;
  }>('SELECT status, suspended_at, suspended_by, suspension_reason FROM public.profiles WHERE id = $1', [
    await idOf(account),
  ]);
  assert.equal(rows.length, 1, `No profile for ${account}`);
  return rows[0];
}

/** Sets up state as the database owner (a trusted context), not as an API caller. */
async function asOwner(sql: string, params: unknown[] = []) {
  const db = await seedDb();
  return db.query(sql, params);
}

const SUSPEND_SQL = 'SELECT public.fn_admin_set_user_suspension($1, true, $2)';
const REACTIVATE_SQL = 'SELECT public.fn_admin_set_user_suspension($1, false, NULL)';

When(
  'the admin suspends the member in the database with the reason {string}',
  async function (this: SongBddWorld, reason: string) {
    await writeAs(this, 'admin', SUSPEND_SQL, [await idOf('member'), reason]);
    assert.equal(state(this).failure, null, JSON.stringify(state(this).failure));
  },
);

When('the admin reactivates the member in the database', async function (this: SongBddWorld) {
  await writeAs(this, 'admin', REACTIVATE_SQL, [await idOf('member')]);
  assert.equal(state(this).failure, null, JSON.stringify(state(this).failure));
});

When("the admin's reactivation is rolled back after the Auth change fails", async function (this: SongBddWorld) {
  const memberId = await idOf('member');
  const [row] = await writeAs<{ snapshot: SuspensionSnapshot }>(
    this,
    'admin',
    `SELECT public.fn_admin_set_user_suspension($1, false, NULL) AS snapshot`,
    [memberId],
  );
  assert.equal(state(this).failure, null, JSON.stringify(state(this).failure));
  assert.ok(row?.snapshot);
  state(this).previousSuspension = row.snapshot;

  await writeAs(
    this,
    'admin',
    `SELECT public.fn_admin_set_user_suspension($1, true, $2, true, $3::jsonb)`,
    [memberId, 'Reactivation rolled back: sign-in could not be restored', JSON.stringify(row.snapshot)],
  );
  assert.equal(state(this).failure, null, JSON.stringify(state(this).failure));
});

Given('the member is suspended', async function (this: SongBddWorld) {
  await asOwner(
    `UPDATE public.profiles
        SET status = 'suspended', suspended_at = now(), suspended_by = $2, suspension_reason = 'Set up by the scenario'
      WHERE id = $1`,
    [await idOf('member'), await idOf('admin')],
  );
});

Given('the admin is suspended', async function (this: SongBddWorld) {
  await asOwner(`UPDATE public.profiles SET status = 'suspended', suspended_at = now() WHERE id = $1`, [
    await idOf('admin'),
  ]);
});

Given('the gatekeeper is also an admin', async function (this: SongBddWorld) {
  await asOwner(`UPDATE public.profiles SET role = 'admin' WHERE id = $1`, [await idOf('gatekeeper')]);
});

Given('the member owns a public playlist {string}', async function (this: SongBddWorld, title: string) {
  await asOwner(`INSERT INTO public.playlists (owner_id, title, is_public) VALUES ($1, $2, true)`, [
    await idOf('member'),
    title,
  ]);
});

Given('the admin has suspended the member', async function (this: SongBddWorld) {
  await writeAs(this, 'admin', SUSPEND_SQL, [await idOf('member'), 'Scenario reason']);
  assert.equal(state(this).failure, null, JSON.stringify(state(this).failure));
});

Then(
  "the member's status is {string} with the reason {string}",
  async function (this: SongBddWorld, status: string, reason: string) {
    const p = await profileOf('member');
    assert.equal(p.status, status);
    assert.equal(p.suspension_reason, reason);
  },
);

Then('the suspension records the admin and the time', async function (this: SongBddWorld) {
  const p = await profileOf('member');
  assert.equal(p.suspended_by, await idOf('admin'));
  assert.ok(p.suspended_at instanceof Date);
});

Then('the member is still active', async function (this: SongBddWorld) {
  assert.equal((await profileOf('member')).status, 'active');
});

Then('the member is still suspended', async function (this: SongBddWorld) {
  assert.equal((await profileOf('member')).status, 'suspended');
});

Then('the admin is still active', async function (this: SongBddWorld) {
  assert.equal((await profileOf('admin')).status, 'active');
});

Then("the admin's status is {string}", async function (this: SongBddWorld, status: string) {
  assert.equal(state(this).failure, null, JSON.stringify(state(this).failure));
  assert.equal((await profileOf('admin')).status, status);
});

Then("the member's status is {string} and no suspension details remain", async function (this: SongBddWorld, status: string) {
  const p = await profileOf('member');
  assert.equal(p.status, status);
  assert.equal(p.suspended_at, null);
  assert.equal(p.suspended_by, null);
  assert.equal(p.suspension_reason, null);
});

Then("the member's original suspension metadata is restored", async function (this: SongBddWorld) {
  const previous = state(this).previousSuspension;
  assert.ok(previous);
  const current = await profileOf('member');
  assert.equal(current.status, 'suspended');
  assert.equal(current.suspended_at?.getTime(), Date.parse(previous.suspended_at ?? ''));
  assert.equal(current.suspended_by, previous.suspended_by);
  assert.equal(current.suspension_reason, previous.suspension_reason);
});

interface AuditRow extends QueryResultRow {
  action: string;
  actor_id: string | null;
  target_user_id: string | null;
  details: Record<string, unknown>;
}

async function auditFor(account: string): Promise<AuditRow[]> {
  const db = await seedDb();
  const { rows } = await db.query<AuditRow>(
    'SELECT action, actor_id, target_user_id, details FROM public.admin_audit_log WHERE target_user_id = $1',
    [await idOf(account)],
  );
  return rows;
}

Then(
  'the audit log has an entry {string} by the admin for the member with the reason {string}',
  async function (this: SongBddWorld, action: string, reason: string) {
    const rows = await auditFor('member');
    assert.equal(rows.length, 1);
    assert.equal(rows[0].action, action);
    assert.equal(rows[0].actor_id, await idOf('admin'));
    assert.deepEqual(rows[0].details, { reason });
  },
);

Then(
  'the audit log has an entry {string} by the admin for the member',
  async function (this: SongBddWorld, action: string) {
    const rows = await auditFor('member');
    assert.equal(rows.length, 1);
    assert.equal(rows[0].action, action);
    assert.equal(rows[0].actor_id, await idOf('admin'));
  },
);

Then('the rollback reason is recorded in the audit log', async function (this: SongBddWorld) {
  const rows = await auditFor('member');
  assert.equal(rows.length, 2);
  const rollbackEntry = rows.find((row) => row.action === 'user_suspended');
  assert.ok(rollbackEntry);
  assert.deepEqual(rollbackEntry.details, {
    reason: state(this).previousSuspension?.suspension_reason,
    rollback_reason: 'Reactivation rolled back: sign-in could not be restored',
  });
});

Then('a guest can still read the playlist {string}', async function (this: SongBddWorld, title: string) {
  const rows = await queryAsAnon('SELECT title FROM public.playlists WHERE title = $1', [title]);
  assert.equal(rows.length, 1);
});

Then("the member's profile row still exists", async function (this: SongBddWorld) {
  assert.equal((await profileOf('member')).status, 'suspended');
});

When('the admin tries to suspend the admin in the database', async function (this: SongBddWorld) {
  await writeAs(this, 'admin', SUSPEND_SQL, [await idOf('admin'), 'Self']);
});

When('the service role suspends the admin directly', async function (this: SongBddWorld) {
  await writeAs(
    this,
    'service',
    `UPDATE public.profiles SET status = 'suspended', suspended_at = now() WHERE id = $1`,
    [await idOf('admin')],
  );
});

When(/^the (gatekeeper|musician|member) tries to suspend the member in the database$/, async function (this: SongBddWorld, who: Account) {
  await writeAs(this, who, SUSPEND_SQL, [await idOf('member'), 'Not allowed']);
});

When("the admin updates the member's status directly", async function (this: SongBddWorld) {
  await writeAs(this, 'admin', `UPDATE public.profiles SET status = 'suspended' WHERE id = $1`, [await idOf('member')]);
});

When('the member updates their own status directly', async function (this: SongBddWorld) {
  await writeAs(this, 'member', `UPDATE public.profiles SET status = 'active' WHERE id = $1`, [await idOf('member')]);
});

When('the member tries to create a playlist', async function (this: SongBddWorld) {
  const rows = await writeAs<{ id: string }>(
    this,
    'member',
    `INSERT INTO public.playlists (owner_id, title) VALUES ($1, 'Written by the scenario') RETURNING id`,
    [await idOf('member')],
  );
  state(this).playlistId = rows[0]?.id;
});

Then('the database refuses with the code {string}', function (this: SongBddWorld, code: string) {
  const failure = state(this).failure;
  assert.ok(failure, 'Expected the database to refuse');
  assert.equal(failure.hint, code, failure.message);
});

Then('the database refuses with {string}', function (this: SongBddWorld, message: string) {
  const failure = state(this).failure;
  assert.ok(failure, 'Expected the database to refuse');
  assert.ok(failure.message.includes(message), `Got: ${failure.message}`);
});

Then('the database refuses the direct update', function (this: SongBddWorld) {
  const s = state(this);
  // Either the guard trigger raises, or row-level security leaves no row to update.
  assert.ok(s.failure || s.rowCount === 0, 'Expected the update to be refused');
});

Then('the database refuses the write', function (this: SongBddWorld) {
  const failure = state(this).failure;
  assert.ok(failure, 'Expected the database to refuse');
  assert.equal(failure.code, '42501', failure.message);
});

Then('the playlist is created', function (this: SongBddWorld) {
  assert.equal(state(this).failure, null, JSON.stringify(state(this).failure));
  assert.ok(state(this).playlistId);
});

Then(/^fn_is_admin\(\) is false for the admin$/, async function () {
  const [row] = await queryAsUser<{ v: boolean }>(await idOf('admin'), 'SELECT public.fn_is_admin() AS v');
  assert.equal(row.v, false);
});

Then('the admin can read the audit entry', async function () {
  const rows = await queryAsUser(await idOf('admin'), 'SELECT id FROM public.admin_audit_log WHERE target_user_id = $1', [
    await idOf('member'),
  ]);
  assert.equal(rows.length, 1);
});

Then('the member cannot read any audit entry', async function () {
  const rows = await queryAsUser(await idOf('member'), 'SELECT id FROM public.admin_audit_log');
  assert.equal(rows.length, 0);
});

Then('the suspension function and the last-admin guard take the advisory lock of the role change', async function () {
  const db = await seedDb();
  const { rows } = await db.query<{ name: string; def: string }>(
    `SELECT p.proname AS name, pg_get_functiondef(p.oid) AS def FROM pg_proc p
      WHERE p.pronamespace = 'public'::regnamespace
        AND p.proname IN ('fn_admin_set_user_suspension', 'fn_guard_last_active_admin')`,
  );
  assert.equal(rows.length, 2);
  for (const row of rows) {
    assert.match(row.def, /pg_advisory_xact_lock\(hashtext\('public\.admin_set_user_role'\)\)/, row.name);
  }
});

Then('every public table with row-level security has the three {string} policies', async function (prefix: string) {
  const { rows } = await asOwner(
    `SELECT c.relname AS table, count(p.polname) FILTER (WHERE p.polname LIKE $1 || '%' AND NOT p.polpermissive) AS guards
       FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       LEFT JOIN pg_policy p ON p.polrelid = c.oid
      WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity
      GROUP BY c.relname`,
    [prefix],
  );
  const missing = (rows as Array<{ table: string; guards: string }>).filter((r) => Number(r.guards) < 3).map((r) => r.table);
  assert.deepEqual(missing, [], `Tables without the suspension write guard (call fn_suspension_write_guard_policies): ${missing.join(', ')}`);
});

// Issue #785: the browser reads the auth cookie to notice that the proxy cleared the session.
type BrowserCookies = SongBddWorld & { browserCookies?: Map<string, string> };

const cookieString = (world: BrowserCookies) =>
  [...(world.browserCookies ?? new Map<string, string>())].map(([name, value]) => `${name}=${value}`).join('; ');

function seesServerSession(world: BrowserCookies): boolean {
  const check = (suspendedAccount as Record<string, unknown>).hasAuthCookie;
  assert.equal(typeof check, 'function', 'lib/auth/suspendedAccount.ts must export hasAuthCookie()');
  return (check as (cookies: string) => boolean)(cookieString(world));
}

Given('the browser holds the session cookie in two chunks and another cookie', function (this: BrowserCookies) {
  this.browserCookies = new Map([
    [`${AUTH_COOKIE_NAME}.0`, 'base64-abc'],
    [`${AUTH_COOKIE_NAME}.1`, 'def'],
    [`${AUTH_COOKIE_NAME}-code-verifier`, 'pkce'],
    ['sfs-locale', 'en'],
  ]);
});

When('the server clears the session cookies of the suspended user', function (this: BrowserCookies) {
  for (const name of [...this.browserCookies!.keys()]) {
    if (isAuthCookieName(name)) this.browserCookies!.delete(name);
  }
});

Then('the browser sees a server session', function (this: BrowserCookies) {
  assert.equal(seesServerSession(this), true);
});

Then('the browser sees no server session', function (this: BrowserCookies) {
  assert.equal(seesServerSession(this), false);
});

// ---------------------------------------------------------------------------
// @seed: SECURITY DEFINER functions that write (issue #717)
// ---------------------------------------------------------------------------

/** Fixed ids; every fixture lives in the scenario's rolled-back transaction. */
const SONG_A = '71700000-0000-4000-8000-000000000001';
const SONG_B = '71700000-0000-4000-8000-000000000002';
const SUGGESTION = '71700000-0000-4000-8000-000000000003';
const EDITED_AT = '2026-12-06T10:00:00.000Z';

async function twoPublicSongs(owner: Account) {
  await asOwner(
    `INSERT INTO public.compositions (id, title, owner_id, is_public)
     VALUES ($1, 'Suspension source 717', $3, true), ($2, 'Suspension target 717', $3, true)`,
    [SONG_A, SONG_B, await idOf(owner)],
  );
}

async function suggestionByMember(status: 'open' | 'declined') {
  await twoPublicSongs('member');
  await asOwner(
    `INSERT INTO public.song_link_suggestions
       (id, source_id, target_id, source_title, target_title, suggested_by, status, reviewed_at)
     VALUES ($1, $2, $3, 'Suspension source 717', 'Suspension target 717', $4, $5::text,
       CASE WHEN $5::text = 'declined' THEN now() END)`,
    [SUGGESTION, SONG_A, SONG_B, await idOf('member'), status],
  );
}

interface WritingCall {
  arrange: () => Promise<void>;
  sql: string;
  params: () => Promise<unknown[]>;
}

const WRITING_CALLS: Record<string, WritingCall> = {
  fn_suggest_song_link: {
    arrange: () => twoPublicSongs('member'),
    sql: 'SELECT public.fn_suggest_song_link($1, $2, NULL)',
    params: async () => [SONG_A, SONG_B],
  },
  fn_withdraw_song_link_suggestion: {
    arrange: () => suggestionByMember('open'),
    sql: 'SELECT public.fn_withdraw_song_link_suggestion($1)',
    params: async () => [SUGGESTION],
  },
  fn_decline_song_link_suggestion: {
    arrange: () => suggestionByMember('open'),
    sql: 'SELECT public.fn_decline_song_link_suggestion($1, NULL)',
    params: async () => [SUGGESTION],
  },
  fn_accept_song_link_suggestion: {
    arrange: () => suggestionByMember('open'),
    sql: 'SELECT public.fn_accept_song_link_suggestion($1, false)',
    params: async () => [SUGGESTION],
  },
  fn_link_song_as_version: {
    arrange: () => twoPublicSongs('gatekeeper'),
    sql: 'SELECT public.fn_link_song_as_version($1, $2)',
    params: async () => [SONG_A, SONG_B],
  },
  fn_reopen_song_link_suggestion: {
    arrange: () => suggestionByMember('declined'),
    sql: 'SELECT public.fn_reopen_song_link_suggestion($1)',
    params: async () => [SUGGESTION],
  },
  fn_clear_catalog_edit: {
    arrange: async () => {
      await twoPublicSongs('member');
      await asOwner(`UPDATE public.compositions SET edited_in_app = true, edited_at = $2 WHERE id = $1`, [
        SONG_A,
        EDITED_AT,
      ]);
    },
    sql: `SELECT public.fn_clear_catalog_edit('song', $1, $2)`,
    params: async () => [SONG_A, EDITED_AT],
  },
  admin_set_user_role: {
    arrange: async () => {},
    sql: `SELECT public.admin_set_user_role($1, 'gatekeeper')`,
    params: async () => [await idOf('member')],
  },
  fn_admin_set_user_suspension: {
    arrange: async () => {},
    sql: SUSPEND_SQL,
    params: async () => [await idOf('member'), 'Scenario reason'],
  },
};

function writingCall(name: string): WritingCall {
  const call = WRITING_CALLS[name];
  assert.ok(call, `No scenario call for ${name}`);
  return call;
}

Given(/^the (member|gatekeeper|admin) can use "(\w+)"$/, async function (who: Account, name: string) {
  // Suspending an admin needs a second active admin (fn_guard_last_active_admin).
  if (who === 'admin') {
    await asOwner(`UPDATE public.profiles SET role = 'admin' WHERE id = $1`, [await idOf('gatekeeper')]);
  }
  await writingCall(name).arrange();
});

Given('the gatekeeper is suspended', async function () {
  await asOwner(`UPDATE public.profiles SET status = 'suspended', suspended_at = now() WHERE id = $1`, [
    await idOf('gatekeeper'),
  ]);
});

When(
  /^the (member|gatekeeper|admin) calls "(\w+)" with a token that is still valid$/,
  async function (this: SongBddWorld, who: Account, name: string) {
    const call = writingCall(name);
    await writeAs(this, who, call.sql, await call.params());
  },
);

Then('the call succeeds', function (this: SongBddWorld) {
  assert.equal(state(this).failure, null, JSON.stringify(state(this).failure));
});

interface FunctionRow extends QueryResultRow {
  name: string;
  signature: string;
  definer: boolean;
  callable: boolean;
  definition: string;
}

const WRITE_STATEMENT =
  /\b(?:insert\s+into|delete\s+from|truncate|merge\s+into)\b|\bupdate\s+(?:only\s+)?[a-z_][\w."]*(?:\s+(?:as\s+)?[a-z_]\w*)?\s+set\b/i;

/**
 * Names of the public functions that write: a write statement in their own body, or a call of a
 * function that does (fn_accept_song_link_suggestion only writes through its core).
 */
function writingFunctions(rows: FunctionRow[]): Set<string> {
  const writing = new Set(rows.filter((r) => WRITE_STATEMENT.test(r.definition)).map((r) => r.name));
  let grew = true;
  while (grew) {
    grew = false;
    for (const row of rows) {
      if (writing.has(row.name)) continue;
      if ([...writing].some((callee) => new RegExp(`\\b${callee}\\s*\\(`).test(row.definition))) {
        writing.add(row.name);
        grew = true;
      }
    }
  }
  return writing;
}

Then(
  'every writing SECURITY DEFINER function that {string} can execute calls fn_is_suspended\\(\\)',
  async function (role: string) {
    const { rows } = await asOwner(
      `SELECT p.proname AS name,
              p.oid::regprocedure::text AS signature,
              p.prosecdef AS definer,
              p.prorettype <> 'trigger'::regtype AND has_function_privilege($1, p.oid, 'EXECUTE') AS callable,
              regexp_replace(pg_get_functiondef(p.oid), '--[^\n]*|/\\*.*?\\*/', '', 'g') AS definition
         FROM pg_proc p
        WHERE p.pronamespace = 'public'::regnamespace AND p.prokind IN ('f', 'p')`,
      [role],
    );
    const all = rows as FunctionRow[];
    // The header repeats the function's own name, so only the body counts.
    const bodies = all.map((r) => ({ ...r, definition: r.definition.slice(r.definition.indexOf('AS $')) }));
    const writing = writingFunctions(bodies);
    const checked = bodies.filter((r) => r.definer && r.callable && writing.has(r.name));

    // Guards the detector itself: a direct writer and one that writes only through a helper.
    for (const known of ['fn_suggest_song_link', 'fn_accept_song_link_suggestion']) {
      assert.ok(checked.some((r) => r.name === known), `${known} was not detected as a writing function`);
    }
    const missing = checked
      .filter((r) => !/\bfn_is_suspended\s*\(/.test(r.definition))
      .map((r) => r.signature)
      .sort();
    assert.deepEqual(missing, [], `Writing SECURITY DEFINER functions without fn_is_suspended(): ${missing.join(', ')}`);
  },
);
