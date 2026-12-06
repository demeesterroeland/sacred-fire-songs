import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { createFakeSupabase, type FakeSupabaseState } from '../../../support/fakeSupabase';
import { changeUserRole, type RoleChangeReason } from '@/lib/admin/roleChange';
import { fetchAdminUserAuditLog } from '@/lib/admin/userQueries';
import type { AdminAuditEntry } from '@/lib/admin/types';
import { profileIdByEmail, queryAsUser, seedDb } from '../../support/db';
import type pg from 'pg';
import type { SongBddWorld } from '../../support/world';

// ---------------------------------------------------------------------------
// Scenario state (testing/bdd/features/admin/admin-user-roles.feature)
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;

export interface AdminRolesBddState {
  /** @seed: number of audit entries of the member before the scenario's first role change. */
  baseline?: number;
  /** @seed: message of the last database refusal. */
  error?: string;
  /** @unit */
  reason?: RoleChangeReason;
  db?: FakeSupabaseState & { tables: Record<string, Row[]> };
  history?: AdminAuditEntry[] | null;
  deniedHistory?: AdminAuditEntry[] | null;
}

function state(world: SongBddWorld): AdminRolesBddState {
  world.adminRoles ??= {};
  return world.adminRoles;
}

const EMAILS: Record<string, string> = {
  admin: 'admin@sfs.example',
  musician: 'expert@sfs.example',
  member: 'member@sfs.example',
  gatekeeper: 'gatekeeper@sfs.example',
};
const idOf = (account: string) => profileIdByEmail(EMAILS[account]);

// ---------------------------------------------------------------------------
// @seed: local Supabase database (testing/bdd/support/db.ts)
// ---------------------------------------------------------------------------

async function auditCount(account: string): Promise<number> {
  const db = await seedDb();
  const { rows } = await db.query<{ n: number }>(
    'SELECT count(*)::int AS n FROM public.admin_audit_log WHERE target_user_id = $1',
    [await idOf(account)]
  );
  return rows[0].n;
}

/**
 * Runs a write as the `authenticated` role with `userId` as auth.uid() and KEEPS its effect inside the
 * scenario transaction (queryAsUser rolls its savepoint back). A refusal rolls back only this statement.
 */
async function writeAsUser(userId: string, sql: string, params: unknown[] = []): Promise<pg.QueryResultRow[]> {
  const db = await seedDb();
  await db.query('SAVEPOINT write_as_user');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: userId, role: 'authenticated' })]);
    await db.query('SET LOCAL ROLE authenticated');
    const { rows } = await db.query(sql, params);
    await db.query('RESET ROLE');
    await db.query('RELEASE SAVEPOINT write_as_user');
    return rows;
  } catch (error) {
    await db.query('ROLLBACK TO SAVEPOINT write_as_user');
    await db.query('RESET ROLE');
    throw error;
  }
}

async function callRoleChange(world: SongBddWorld, caller: string, target: string, role: string) {
  const s = state(world);
  s.baseline ??= await auditCount(target);
  s.error = undefined;
  try {
    await writeAsUser(await idOf(caller), 'SELECT public.admin_set_user_role($1::uuid, $2::public.user_role) AS changed', [
      await idOf(target),
      role,
    ]);
  } catch (error) {
    s.error = (error as Error).message;
  }
}

async function roleOf(account: string): Promise<string> {
  const db = await seedDb();
  const { rows } = await db.query<{ role: string }>('SELECT role::text AS role FROM public.profiles WHERE id = $1', [
    await idOf(account),
  ]);
  return rows[0].role;
}

When(
  /^the admin changes the role of the (member|musician|gatekeeper) to "(\w+)"$/,
  async function (this: SongBddWorld, account: string, role: string) {
    await callRoleChange(this, 'admin', account, role);
  }
);

Given(
  /^the admin changed the role of the member to "(\w+)"$/,
  async function (this: SongBddWorld, role: string) {
    await callRoleChange(this, 'admin', 'member', role);
    assert.equal(state(this).error, undefined, 'the setup role change must succeed');
  }
);

When(/^the admin changes their own role to "(\w+)"$/, async function (this: SongBddWorld, role: string) {
  await callRoleChange(this, 'admin', 'admin', role);
});

When(
  /^the (member|gatekeeper|musician) calls the role change for the member with "(\w+)"$/,
  async function (this: SongBddWorld, caller: string, role: string) {
    await callRoleChange(this, caller, 'member', role);
  }
);

When(
  'the admin updates the role of the member with a plain profile update',
  async function (this: SongBddWorld) {
    const s = state(this);
    s.error = undefined;
    try {
      await writeAsUser(await idOf('admin'), `UPDATE public.profiles SET role = 'gatekeeper' WHERE id = $1`, [
        await idOf('member'),
      ]);
    } catch (error) {
      s.error = (error as Error).message;
    }
  }
);

Given('the musician is a second admin and the admin account is suspended', async function () {
  const db = await seedDb();
  // Whatever the status rules of Story 3.6.3 are, the guard in admin_set_user_role must hold on its own, so
  // this scenario makes fn_is_admin() role-only and fn_is_suspended() false (#717 checks it too) and adds the
  // status column if that migration is not applied yet. DDL is transactional: it all rolls back with the scenario.
  await db.query(`ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active'`);
  await db.query(`CREATE OR REPLACE FUNCTION public.fn_is_admin() RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path = public
                  AS $$ SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') $$`);
  await db.query(`CREATE OR REPLACE FUNCTION public.fn_is_suspended() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER
                  SET search_path = '' AS $$ SELECT false $$`);
  await db.query(`UPDATE public.profiles SET role = 'admin' WHERE id = $1`, [await idOf('musician')]);
  await db.query(`UPDATE public.profiles SET status = 'suspended' WHERE id = $1`, [await idOf('admin')]);
});

Then(/^the member's role is "(\w+)"$/, async function (role: string) {
  assert.equal(await roleOf('member'), role);
});
Then(/^the (musician|admin)'s role is "(\w+)"$/, async function (account: string, role: string) {
  assert.equal(await roleOf(account), role);
});

Then('the member gets gatekeeper permissions on the next request', async function () {
  // The app reads the role from profiles on every request (no role claim in the session token), so a
  // gatekeeper-only right must work at once: editing a public playlist the member does not own.
  const db = await seedDb();
  const {
    rows: [playlist],
  } = await db.query<{ id: string }>(
    `INSERT INTO public.playlists (owner_id, title, is_public) VALUES ($1, 'BDD public playlist', true) RETURNING id`,
    [await idOf('admin')]
  );
  const [row] = await queryAsUser<{ can_edit: boolean }>(
    await idOf('member'),
    'SELECT public.fn_can_edit_playlist($1) AS can_edit',
    [playlist.id]
  );
  assert.equal(row.can_edit, true, 'a gatekeeper can edit a public playlist of someone else');
});

Then(
  /^the audit log records the old role "(\w+)", the new role "(\w+)", the admin and a timestamp$/,
  async function (this: SongBddWorld, oldRole: string, newRole: string) {
    const db = await seedDb();
    const { rows } = await db.query<{ actor_id: string; action: string; details: Row; recent: boolean }>(
      `SELECT actor_id, action, details, created_at > now() - interval '1 minute' AS recent
         FROM public.admin_audit_log WHERE target_user_id = $1 ORDER BY created_at DESC`,
      [await idOf('member')]
    );
    assert.equal(rows.length, (state(this).baseline ?? 0) + 1, 'exactly one new audit entry');
    assert.equal(rows[0].action, 'role_changed');
    assert.deepEqual(rows[0].details, { old_role: oldRole, new_role: newRole });
    assert.equal(rows[0].actor_id, await idOf('admin'));
    assert.equal(rows[0].recent, true);
  }
);

Then('the audit log has no entry for the member', async function (this: SongBddWorld) {
  assert.equal(await auditCount('member'), state(this).baseline ?? 0);
});

Then(
  /^the audit log for the member holds both changes: "(\w+)" to "(\w+)" and "(\w+)" to "(\w+)"$/,
  async function (a: string, b: string, c: string, d: string) {
    const db = await seedDb();
    const { rows } = await db.query<{ details: Row }>(
      `SELECT details FROM public.admin_audit_log WHERE target_user_id = $1 ORDER BY created_at DESC, id LIMIT 2`,
      [await idOf('member')]
    );
    // Both changes ran in one transaction (same now()), so this compares the two most recent entries as a set;
    // the newest-first order of the history is covered by the @unit scenario.
    const seen = rows.map((r) => `${r.details.old_role}>${r.details.new_role}`).sort();
    assert.deepEqual(seen, [`${a}>${b}`, `${c}>${d}`].sort());
  }
);

Then(/^the request is rejected with "([^"]+)"$/, function (this: SongBddWorld, message: string) {
  assert.ok(state(this).error, `Expected a refusal containing "${message}", but the call succeeded`);
  assert.ok(state(this).error!.includes(message), `Expected "${message}", got "${state(this).error}"`);
});

Then('the admin can read the audit log entry of the member', async function () {
  const rows = await queryAsUser(await idOf('admin'), 'SELECT id FROM public.admin_audit_log WHERE target_user_id = $1', [
    await idOf('member'),
  ]);
  assert.ok(rows.length >= 1);
});

Then('the member, the gatekeeper and the musician cannot read any audit log entry', async function () {
  for (const account of ['member', 'gatekeeper', 'musician']) {
    const rows = await queryAsUser(await idOf(account), 'SELECT id FROM public.admin_audit_log');
    assert.equal(rows.length, 0, `${account} reading the audit log`);
  }
});

Then('the admin cannot insert, update or delete an audit log entry directly', async function () {
  const admin = await idOf('admin');
  const member = await idOf('member');
  const statements = [
    [`INSERT INTO public.admin_audit_log (actor_id, target_user_id, action) VALUES ($1, $2, 'role_changed')`, [admin, member]],
    [`UPDATE public.admin_audit_log SET action = 'x'`, []],
    [`DELETE FROM public.admin_audit_log`, []],
  ] as const;
  for (const [sql, params] of statements) {
    await assert.rejects(queryAsUser(admin, sql, [...params]), /permission denied/, sql);
  }
});

// ---------------------------------------------------------------------------
// @unit: lib/admin/roleChange.ts and lib/admin/userQueries.ts with test doubles
// ---------------------------------------------------------------------------

When(
  /^the database refuses the role change with code "([^"]+)" and message "([^"]+)"$/,
  async function (this: SongBddWorld, code: string, message: string) {
    const rpc = async () => ({ data: null, error: { code, message } });
    const result = await changeUserRole({ rpc } as never, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', 'member');
    assert.equal(result.ok, false);
    state(this).reason = result.ok ? undefined : result.reason;
  }
);

Then(/^the role change reports the reason "(\w+)"$/, function (this: SongBddWorld, reason: string) {
  assert.equal(state(this).reason, reason);
});

const ADMIN_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const MEMBER_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const profileRow = (id: string, role: string, name: string | null) => ({
  id,
  email: `${role}@sfs.example`,
  role,
  full_name: name,
  avatar_url: null,
  created_at: '2026-01-01T12:00:00Z',
  last_seen_at: null,
});

Given('the audit log of the member holds two role changes by the admin', function (this: SongBddWorld) {
  const entry = (id: string, at: string, from: string, to: string) => ({
    id,
    actor_id: ADMIN_ID,
    target_user_id: MEMBER_ID,
    action: 'role_changed',
    details: { old_role: from, new_role: to },
    created_at: at,
  });
  state(this).db = {
    authUser: { id: ADMIN_ID },
    tables: {
      profiles: [profileRow(ADMIN_ID, 'admin', 'Ada Admin'), profileRow(MEMBER_ID, 'member', null)],
      admin_audit_log: [
        entry('1', '2026-12-01T10:00:00Z', 'member', 'gatekeeper'),
        entry('2', '2026-12-02T10:00:00Z', 'gatekeeper', 'expert'),
      ],
    },
  };
});

When('the admin opens the details of the member', async function (this: SongBddWorld) {
  const s = state(this);
  assert.ok(s.db);
  s.history = await fetchAdminUserAuditLog(createFakeSupabase(s.db).client, MEMBER_ID);
  s.db.authUser = { id: MEMBER_ID };
  s.deniedHistory = await fetchAdminUserAuditLog(createFakeSupabase(s.db).client, MEMBER_ID);
});

Then("the history shows the newest change first with the admin's name", function (this: SongBddWorld) {
  const history = state(this).history;
  assert.ok(history);
  assert.deepEqual(
    history.map((e) => [e.details.old_role, e.details.new_role, e.actor_name]),
    [
      ['gatekeeper', 'expert', 'Ada Admin'],
      ['member', 'gatekeeper', 'Ada Admin'],
    ]
  );
});

Then('a non-admin cannot read the history', function (this: SongBddWorld) {
  assert.equal(state(this).deniedHistory, null);
});
