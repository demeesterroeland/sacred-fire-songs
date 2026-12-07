// Story 3.6.9 (#714) — testing/bdd/features/admin/admin-resend-invitation.feature
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { fetchInvitationPanelState, resendInvitation, type ResendInvitationDeps } from '../../../../lib/admin/resendInvitation';
import type { ResendInvitationResult } from '../../../../lib/admin/inviteTypes';
import { authErrorPath, errorKeyForRedirect } from '../../../../lib/auth/notice';
import en from '../../../../messages/en';
import { profileIdByEmail, queryAsServiceRole, queryAsUser, seedDb } from '../../support/db';

const ADMIN_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const TARGET_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const REDIRECT = 'http://localhost:3000/auth/finish-registration';

interface Account {
  email: string;
  role: string;
  status: 'active' | 'suspended';
  invited_at: string | null;
  last_seen_at: string | null;
  confirmed: boolean;
  lastSignIn: string | null;
  passwordSet?: boolean;
}

interface Ctx {
  authorized: boolean;
  account?: Account;
  rateLimited: boolean;
  auditFails: boolean;
  invites: Array<{ email: string; redirectTo: string }>;
  audit: Array<Record<string, unknown>>;
  deleted: string[];
  profileUpdates: number;
  lastResult?: ResendInvitationResult;
  expiredPath?: string;
}

const ctxs = new WeakMap<object, Ctx>();
const get = (w: object): Ctx => {
  let c = ctxs.get(w);
  if (!c) {
    c = { authorized: false, rateLimited: false, auditFails: false, invites: [], audit: [], deleted: [], profileUpdates: 0 };
    ctxs.set(w, c);
  }
  return c;
};

const authUserOf = (a: Account) => ({
  id: TARGET_ID,
  email: a.email,
  invited_at: a.invited_at && !a.email.startsWith('created') ? a.invited_at : null,
  email_confirmed_at: a.confirmed ? '2026-12-06T11:00:00Z' : null,
  last_sign_in_at: a.lastSignIn,
  banned_until: a.status === 'suspended' ? '2999-01-01T00:00:00Z' : null,
  user_metadata: a.passwordSet ? { password_set: true } : {},
});

function buildDeps(c: Ctx): ResendInvitationDeps {
  const a = c.account;
  const admin = {
    auth: {
      admin: {
        getUserById: async () => (a ? { data: { user: authUserOf(a) }, error: null } : { data: { user: null }, error: { status: 404, code: 'user_not_found', message: 'User not found' } }),
        inviteUserByEmail: async (email: string, options: { redirectTo: string }) => {
          if (c.rateLimited) return { data: { user: null }, error: { status: 429, code: 'over_email_send_rate_limit', message: 'Rate limit' } };
          c.invites.push({ email, redirectTo: options.redirectTo });
          return { data: { user: { id: TARGET_ID } }, error: null };
        },
        deleteUser: async (id: string) => {
          c.deleted.push(id);
          return { data: { user: null }, error: null };
        },
      },
    },
    from: (table: string) => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: a ? { id: TARGET_ID, email: a.email, role: a.role, status: a.status } : null, error: null }) }),
      }),
      update: () => {
        c.profileUpdates += 1;
        return { eq: async () => ({ error: null }) };
      },
      insert: async (row: Record<string, unknown>) => {
        if (c.auditFails) return { error: { message: 'audit failed' } };
        if (table === 'admin_audit_log') c.audit.push(row);
        return { error: null };
      },
    }),
  };
  return {
    access: async () => ({ authorized: c.authorized, user: c.authorized ? { id: ADMIN_ID } : null }),
    admin: admin as unknown as ResendInvitationDeps['admin'],
    redirectTo: async () => REDIRECT,
  };
}

const account = (c: Ctx, over: Partial<Account> & { email: string }) => {
  c.account = {
    role: 'member',
    status: 'active',
    invited_at: '2026-12-06T10:00:00Z',
    last_seen_at: null,
    confirmed: false,
    lastSignIn: null,
    ...over,
  };
};

Given('an admin session is active for invitation resend', function (this: object) {
  get(this).authorized = true;
});
Given('a non-admin session is active for invitation resend', function (this: object) {
  get(this).authorized = false;
});

Given('{string} was invited as {string} and has not signed in yet', function (this: object, email: string, role: string) {
  account(get(this), { email, role });
});
Given('{string} was invited and is suspended', function (this: object, email: string) {
  account(get(this), { email, status: 'suspended' });
});
Given('{string} has signed in at least once', function (this: object, email: string) {
  account(get(this), { email, confirmed: true, lastSignIn: '2026-12-06T11:00:00Z', last_seen_at: '2026-12-06T11:00:00Z' });
});
Given('{string} opened the invitation link but never chose a password', function (this: object, email: string) {
  // Opening the link signs the person in: the auth server sets last_sign_in_at together with email_confirmed_at.
  account(get(this), { email, confirmed: true, lastSignIn: '2026-12-06T11:00:00.155Z' });
});
Given('{string} chose a password but has not opened a page yet', function (this: object, email: string) {
  account(get(this), { email, confirmed: true, lastSignIn: '2026-12-06T11:00:00.155Z', passwordSet: true });
});
Given('{string} was created with a one-time password and has not signed in yet', function (this: object, email: string) {
  account(get(this), { email, confirmed: true });
});
Given('the auth server refuses another mail for now', function (this: object) {
  get(this).rateLimited = true;
});
Given('the audit log cannot be written', function (this: object) {
  get(this).auditFails = true;
});

When('the admin chooses "Resend invitation" on the user\'s detail page', async function (this: object) {
  const c = get(this);
  c.lastResult = await resendInvitation(buildDeps(c), TARGET_ID);
});

Then('a new invitation is sent to {string} that returns to {string}', function (this: object, email: string, path: string) {
  const c = get(this);
  assert.ok(c.lastResult?.ok);
  assert.deepEqual(c.invites, [{ email, redirectTo: `http://localhost:3000${path}` }]);
});
Then('the audit log records who resent it', function (this: object) {
  const c = get(this);
  assert.equal(c.audit.length, 1);
  assert.equal(c.audit[0].action, 'user_invite_resent');
  assert.equal(c.audit[0].actor_id, ADMIN_ID);
  assert.equal(c.audit[0].target_user_id, TARGET_ID);
});
Then('the account keeps its role {string} and is not recreated', function (this: object, role: string) {
  const c = get(this);
  assert.equal(c.account?.role, role);
  assert.equal(c.audit[0].details && (c.audit[0].details as { role: string }).role, role);
  assert.equal(c.profileUpdates, 0);
  assert.deepEqual(c.deleted, []);
});

Then('the detail page offers no "Resend invitation"', async function (this: object) {
  const c = get(this);
  const a = c.account!;
  const state = await fetchInvitationPanelState(buildDeps(c).admin, TARGET_ID, { status: a.status, invited_at: a.invited_at, last_seen_at: a.last_seen_at });
  assert.notEqual(state, 'resendable');
});
Then('the detail page offers no "Resend invitation" but points to the one-time password', async function (this: object) {
  const c = get(this);
  const a = c.account!;
  const state = await fetchInvitationPanelState(buildDeps(c).admin, TARGET_ID, { status: a.status, invited_at: a.invited_at, last_seen_at: a.last_seen_at });
  assert.equal(state, 'confirmed');
});

Then('the detail page offers no "Resend invitation" and no note', async function (this: object) {
  const c = get(this);
  const a = c.account!;
  const state = await fetchInvitationPanelState(buildDeps(c).admin, TARGET_ID, { status: a.status, invited_at: a.invited_at, last_seen_at: a.last_seen_at });
  assert.equal(state, null);
});

Then('resending is refused with {string} and nothing is sent', function (this: object, code: string) {
  const c = get(this);
  assert.deepEqual(c.lastResult, { ok: false, error: code });
  assert.deepEqual(c.invites, []);
  assert.deepEqual(c.audit, []);
  assert.deepEqual(c.deleted, []);
});
Then('resending is refused with {string} and nothing is recorded', function (this: object, code: string) {
  const c = get(this);
  assert.deepEqual(c.lastResult, { ok: false, error: code });
  assert.deepEqual(c.audit, []);
  assert.deepEqual(c.deleted, []);
});
Then('the invitation counts as sent but not recorded, and the account still exists', function (this: object) {
  const c = get(this);
  assert.deepEqual(c.lastResult, { ok: true, userId: TARGET_ID, email: 'invitee@sfs.example', auditLogged: false });
  assert.equal(c.invites.length, 1);
  assert.deepEqual(c.deleted, []);
});

// ---- expired link ---------------------------------------------------------
Given('the invite link has expired', function (this: object) {
  // The auth server answers an expired token with `otp_expired`; /auth/confirm redirects with the kind of link.
  get(this).expiredPath = authErrorPath('otp_expired', 'invite');
});
When('the invitee opens it', function (this: object) {
  assert.ok(get(this).expiredPath);
});
Then('the app explains the link expired and to ask an admin for a new invitation', function (this: object) {
  const url = new URL(get(this).expiredPath!, 'http://localhost');
  assert.equal(url.pathname, '/auth/error');
  const key = errorKeyForRedirect(url.searchParams.get('reason'), url.searchParams.get('flow'));
  assert.equal(key, 'auth.error.inviteExpired');
  assert.match(en[key], /expired/);
  assert.match(en[key], /Ask an administrator to send you a new invitation/);
});
Then('an expired link of another kind keeps the general sentence', function (this: object) {
  const url = new URL(authErrorPath('otp_expired', null), 'http://localhost');
  assert.equal(errorKeyForRedirect(url.searchParams.get('reason'), url.searchParams.get('flow')), 'errors.auth.linkExpired');
});

// ---- @seed ----------------------------------------------------------------
Then('the server can record a user_invite_resent audit entry with the service role', async function () {
  const actorId = await profileIdByEmail('admin@sfs.example');
  const targetId = await profileIdByEmail('member@sfs.example');
  const rows = await queryAsServiceRole<{ action: string }>(
    `INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
     VALUES ($1, $2, 'user_invite_resent', '{"role":"member","email":"member@sfs.example"}')
     RETURNING action`,
    [actorId, targetId],
  );
  assert.equal(rows[0].action, 'user_invite_resent');
});
Then('the admin account can read the user_invite_resent audit entry', async function () {
  const actorId = await profileIdByEmail('admin@sfs.example');
  const targetId = await profileIdByEmail('member@sfs.example');
  const db = await seedDb();
  await db.query(
    `INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details) VALUES ($1, $2, 'user_invite_resent', '{}')`,
    [actorId, targetId],
  );
  const rows = await queryAsUser<{ action: string }>(actorId, `SELECT action FROM public.admin_audit_log WHERE action = 'user_invite_resent'`);
  assert.equal(rows.length, 1);
});
Then('the member account cannot read the admin audit log for resend entries', async function () {
  const actorId = await profileIdByEmail('admin@sfs.example');
  const targetId = await profileIdByEmail('member@sfs.example');
  const db = await seedDb();
  await db.query(
    `INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details) VALUES ($1, $2, 'user_invite_resent', '{}')`,
    [actorId, targetId],
  );
  const rows = await queryAsUser<{ action: string }>(targetId, `SELECT action FROM public.admin_audit_log WHERE action = 'user_invite_resent'`);
  assert.equal(rows.length, 0);
});
