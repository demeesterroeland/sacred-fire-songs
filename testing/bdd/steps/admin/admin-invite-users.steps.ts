// Story 3.6.2 (#275) — testing/bdd/features/admin/admin-invite-users.feature
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { needsInvitePassword, checkNewPassword } from '../../../../lib/auth/invitePassword';
import { resolveSiteOrigin } from '../../../../lib/admin/siteOrigin';
import { inviteOrCreateUser, type InviteDeps, type InviteResult } from '../../../../lib/admin/inviteUser';
import { getActivityStatus } from '../../../../lib/admin/userOverview';
import { profileIdByEmail, queryAsAnon, queryAsServiceRole, queryAsUser, seedDb } from '../../support/db';

interface Ctx {
  authorized: boolean;
  failAudit: boolean;
  siteOrigin: string | null;
  invitedUser?: { invited_at: string; user_metadata: Record<string, unknown> };
  invitationOrigin?: string | null;
  registered: Set<string>;
  accounts: Array<{ id: string; email: string; password?: string; confirmed: boolean }>;
  invitations: Array<{ email: string; redirectTo?: string }>;
  profiles: Map<string, Record<string, unknown>>;
  audit: Array<Record<string, unknown>>;
  results: InviteResult[];
}
const ctxs = new WeakMap<object, Ctx>();
const get = (w: object): Ctx => {
  let c = ctxs.get(w);
  if (!c) {
    c = { authorized: false, failAudit: false, siteOrigin: 'https://songs.example', registered: new Set(), accounts: [], invitations: [], profiles: new Map(), audit: [], results: [] };
    ctxs.set(w, c);
  }
  return c;
};

function deps(c: Ctx): InviteDeps {
  const newUser = (email: string, password?: string, confirmed = false) => {
    const id = `user-${c.accounts.length + 1}`;
    c.accounts.push({ id, email, password, confirmed });
    c.profiles.set(id, { id, email, role: 'member', last_seen_at: null, invited_at: null });
    return { data: { user: { id } }, error: null };
  };
  const admin = {
    auth: {
      admin: {
        inviteUserByEmail: async (email: string, opts?: { redirectTo?: string }) => {
          c.invitations.push({ email, redirectTo: opts?.redirectTo });
          return newUser(email);
        },
        createUser: async (a: { email: string; password?: string; email_confirm?: boolean }) => newUser(a.email, a.password, !!a.email_confirm),
        deleteUser: async (id: string) => {
          c.accounts = c.accounts.filter((x) => x.id !== id);
          c.profiles.delete(id);
          return { data: null, error: null };
        },
      },
    },
    from: (table: string) => ({
      select: () => ({
        eq: (_col: string, email: string) => ({ maybeSingle: async () => ({ data: c.registered.has(email) ? { id: 'existing' } : null, error: null }) }),
      }),
      update: (patch: Record<string, unknown>) => ({
        eq: (_col: string, id: string) => ({
          select: async () => {
            const row = c.profiles.get(id);
            if (row) Object.assign(row, patch);
            return { data: row ? [{ id }] : [], error: null };
          },
        }),
      }),
      insert: async (row: Record<string, unknown>) => {
        if (table === 'admin_audit_log') {
          if (c.failAudit) return { error: { message: 'audit failed' } };
          c.audit.push(row);
        }
        return { error: null };
      },
    }),
  };
  return {
    access: async () => ({ authorized: c.authorized, user: { id: 'admin-id' } }),
    admin: admin as unknown as InviteDeps['admin'],
    redirectTo: async () => (c.siteOrigin ? `${c.siteOrigin}/auth/finish-registration` : null),
    now: () => new Date('2026-12-05T12:00:00Z'),
  };
}

const last = (w: object) => get(w).results.at(-1)!;

Given('I am logged in as an Admin', function (this: object) {
  get(this).authorized = true;
});
Given('I am logged in as a {string}', function (this: object, role: string) {
  get(this).authorized = role.toLowerCase() === 'admin';
});
Given('the auth server is not available for the audit entry', function (this: object) {
  get(this).failAudit = true;
});
Given('the site URL is not configured', function (this: object) {
  get(this).siteOrigin = null;
});
Given('{string} is already registered', function (this: object, email: string) {
  get(this).registered.add(email.toLowerCase());
});

When('I invite {string} as {string}', async function (this: object, email: string, role: string) {
  const c = get(this);
  c.results.push(await inviteOrCreateUser(deps(c), 'invite', { email, role }));
});
When('I create a user {string} as {string}', async function (this: object, email: string, role: string) {
  const c = get(this);
  c.results.push(await inviteOrCreateUser(deps(c), 'create', { email, role }));
});
When('I call the invite action directly with {string} as {string}', async function (this: object, email: string, role: string) {
  const c = get(this);
  c.results.push(await inviteOrCreateUser(deps(c), 'invite', { email, role }));
});
When('I call the create action directly with {string} as {string}', async function (this: object, email: string, role: string) {
  const c = get(this);
  c.results.push(await inviteOrCreateUser(deps(c), 'create', { email, role }));
});

Then('an invitation is sent to {string} that returns to {string}', function (this: object, email: string, path: string) {
  const c = get(this);
  assert.equal(last(this).ok, true);
  assert.deepEqual(c.invitations, [{ email, redirectTo: `https://songs.example${path}` }]);
});
Then('the new account has the role {string} and the status {string}', function (this: object, role: string, status: string) {
  const row = [...get(this).profiles.values()][0];
  assert.equal(row.role, role);
  const shown = getActivityStatus(row.last_seen_at as string | null, new Date(), row.invited_at as string | null);
  assert.equal(shown, status.toLowerCase());
});
Then('the audit log records that I invited {string} as {string}', function (this: object, email: string, role: string) {
  const [entry] = get(this).audit;
  assert.equal(entry.actor_id, 'admin-id');
  assert.equal(entry.action, 'user_invited');
  assert.deepEqual(entry.details, { role, email });
});
Then('the account is confirmed and has the role {string}', function (this: object, role: string) {
  const c = get(this);
  assert.equal(c.accounts[0].confirmed, true);
  assert.equal([...c.profiles.values()][0].role, role);
});
Then('I am shown a one-time password once', function (this: object) {
  const r = last(this);
  assert.ok(r.ok && r.oneTimePassword);
  assert.equal(get(this).accounts[0].password, r.oneTimePassword);
});
Then('the audit log records the creation of {string}', function (this: object, email: string) {
  const [entry] = get(this).audit;
  assert.equal(entry.action, 'user_created');
  assert.equal((entry.details as { email: string }).email, email);
});
Then('the audit log does not contain the one-time password', function (this: object) {
  const r = last(this);
  assert.ok(r.ok && r.oneTimePassword && r.oneTimePassword.length >= 20);
  assert.ok(!JSON.stringify(get(this).audit).includes(r.oneTimePassword));
});
Then('the one-time password has a lower-case letter, an upper-case letter, a digit and a symbol', function (this: object) {
  const r = last(this);
  assert.ok(r.ok && r.oneTimePassword);
  assert.match(r.oneTimePassword, /[a-z]/);
  assert.match(r.oneTimePassword, /[A-Z]/);
  assert.match(r.oneTimePassword, /[0-9]/);
  assert.match(r.oneTimePassword, /[^A-Za-z0-9]/);
});
Then('the new account is removed again and nothing is audited', function (this: object) {
  const c = get(this);
  assert.deepEqual(last(this), { ok: false, error: 'failed' });
  assert.equal(c.accounts.length, 0);
  assert.equal(c.profiles.size, 0);
  assert.equal(c.audit.length, 0);
});

// Invited user: password step on /auth/finish-registration, and the origin of the invitation link.
When('an invited user without a password opens the finish-registration page', function (this: object) {
  get(this).results.length = 0;
  get(this).invitedUser = { invited_at: '2026-12-05T12:00:00Z', user_metadata: {} };
});
Then('the page asks for a password and its confirmation', function (this: object) {
  assert.equal(needsInvitePassword(get(this).invitedUser), true);
});
Then('mismatching passwords are refused', function () {
  assert.equal(checkNewPassword('Abcdef1!x', 'Abcdef1!y'), 'mismatch');
  assert.equal(checkNewPassword('Abcdef1!x', 'Abcdef1!x'), null);
});
Then('a user who signed up themselves is not asked for a password there', function () {
  assert.equal(needsInvitePassword({ user_metadata: {} }), false);
});
When('the admin Users page builds the invitation link in production', function (this: object) {
  const c = get(this);
  const headers = { get: (name: string) => (name === 'host' ? 'evil.example' : null) };
  c.invitationOrigin = resolveSiteOrigin({ siteUrl: undefined, nodeEnv: 'production', headers });
});
Then('no link is built from the request host', function (this: object) {
  assert.equal(get(this).invitationOrigin, null);
});
Then('I see the error {string} and no account or invitation is created', function (this: object, error: string) {
  const c = get(this);
  assert.deepEqual(last(this), { ok: false, error });
  assert.equal(c.accounts.length, 0);
  assert.equal(c.invitations.length, 0);
  assert.equal(c.audit.length, 0);
});
Then('both requests are rejected as {string} and nothing is created', function (this: object, error: string) {
  const c = get(this);
  assert.deepEqual(c.results, [{ ok: false, error }, { ok: false, error }]);
  assert.equal(c.accounts.length, 0);
  assert.equal(c.audit.length, 0);
});

// ---- @seed -----------------------------------------------------------------
Then('the admin account can read the admin audit log', async function () {
  const db = await seedDb();
  await db.query(`INSERT INTO public.admin_audit_log (actor_id, action) VALUES (NULL, 'test.bdd')`);
  const rows = await queryAsUser(await profileIdByEmail('admin@sfs.example'), `SELECT id FROM public.admin_audit_log WHERE action = 'test.bdd'`);
  assert.equal(rows.length, 1);
});
Then('the member account cannot read the admin audit log', async function () {
  const rows = await queryAsUser(await profileIdByEmail('member@sfs.example'), `SELECT id FROM public.admin_audit_log`);
  assert.equal(rows.length, 0);
});
Then('the member account cannot write to the admin audit log', async function () {
  const id = await profileIdByEmail('member@sfs.example');
  await assert.rejects(queryAsUser(id, `INSERT INTO public.admin_audit_log (actor_id, action) VALUES ($1, 'user_invited')`, [id]), /permission denied/);
});
Then('the profiles table has the column {string}', async function (column: string) {
  const db = await seedDb();
  const { rows } = await db.query(`SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='profiles' AND column_name=$1`, [column]);
  assert.equal(rows.length, 1);
});
Then('anonymous visitors have no access to the admin audit log', async function () {
  await assert.rejects(queryAsAnon(`SELECT id FROM public.admin_audit_log`), /permission denied/);
});
Then('the server can write an audit entry with the service role', async function () {
  const rows = await queryAsServiceRole<{ id: string }>(
    `INSERT INTO public.admin_audit_log (actor_id, action, details) VALUES (NULL, 'user_invited', '{"role":"member"}') RETURNING id`,
  );
  assert.equal(rows.length, 1);
});
