// Story 3.6.11 (#766) — testing/bdd/features/admin/admin-regenerate-otp.feature
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { regenerateUserOtp, type RegenerateOtpDeps } from '../../../../lib/admin/regenerateOtp';
import type { RegenerateOtpResult } from '../../../../lib/admin/inviteTypes';
import { profileIdByEmail, queryAsServiceRole } from '../../support/db';

const ADMIN_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const TARGET_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const SUSPENDED_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14';

interface Ctx {
  authorized: boolean;
  profiles: Map<string, { id: string; email: string; status: 'active' | 'suspended'; password: string }>;
  audit: Array<Record<string, unknown>>;
  lastResult?: RegenerateOtpResult;
  previousPassword?: string;
}

const ctxs = new WeakMap<object, Ctx>();
const get = (w: object): Ctx => {
  let c = ctxs.get(w);
  if (!c) {
    c = { authorized: false, profiles: new Map(), audit: [] };
    ctxs.set(w, c);
  }
  return c;
};

function buildDeps(c: Ctx): RegenerateOtpDeps {
  const admin = {
    auth: {
      admin: {
        updateUserById: async (id: string, attrs: { password: string }) => {
          const user = c.profiles.get(id);
          if (!user) return { data: { user: null }, error: { code: 'user_not_found', status: 404, message: 'User not found' } };
          user.password = attrs.password;
          return { data: { user: { id } }, error: null };
        },
      },
    },
    from: (table: string) => ({
      select: () => ({
        eq: (_col: string, id: string) => ({
          maybeSingle: async () => {
            const p = c.profiles.get(id);
            return { data: p ? { id: p.id, email: p.email, status: p.status } : null, error: null };
          },
        }),
      }),
      insert: async (row: Record<string, unknown>) => {
        if (table === 'admin_audit_log') c.audit.push(row);
        return { error: null };
      },
    }),
  };

  return {
    access: async () => ({ authorized: c.authorized, user: { id: ADMIN_ID } }),
    admin: admin as unknown as RegenerateOtpDeps['admin'],
  };
}

Given('an admin session is active for OTP regeneration', function (this: object) {
  get(this).authorized = true;
});

Given('a non-admin session is active for OTP regeneration', function (this: object) {
  get(this).authorized = false;
});

Given('an existing active user {string}', function (this: object, email: string) {
  const c = get(this);
  c.previousPassword = 'Old!Password#2026';
  c.profiles.set(TARGET_ID, { id: TARGET_ID, email, status: 'active', password: c.previousPassword });
});

Given('an existing suspended user {string}', function (this: object, email: string) {
  const c = get(this);
  c.profiles.set(SUSPENDED_ID, { id: SUSPENDED_ID, email, status: 'suspended', password: 'Suspended!Password#2026' });
});

When('the admin regenerates the one-time password for that user', async function (this: object) {
  const c = get(this);
  c.lastResult = await regenerateUserOtp(buildDeps(c), TARGET_ID);
});

When('the admin tries to regenerate a one-time password for themselves', async function (this: object) {
  const c = get(this);
  c.lastResult = await regenerateUserOtp(buildDeps(c), ADMIN_ID);
});

When('the admin tries to regenerate a one-time password for the suspended user', async function (this: object) {
  const c = get(this);
  c.lastResult = await regenerateUserOtp(buildDeps(c), SUSPENDED_ID);
});

When('that caller tries to regenerate a one-time password for an existing active user', async function (this: object) {
  const c = get(this);
  if (!c.profiles.has(TARGET_ID)) {
    c.previousPassword = 'Old!Password#2026';
    c.profiles.set(TARGET_ID, { id: TARGET_ID, email: 'mia@example.com', status: 'active', password: c.previousPassword });
  }
  c.lastResult = await regenerateUserOtp(buildDeps(c), TARGET_ID);
});

Then('a strict one-time password is returned once and replaces the previous password', function (this: object) {
  const c = get(this);
  assert.ok(c.lastResult?.ok);
  const otp = c.lastResult.oneTimePassword;
  assert.ok(otp.length >= 20);
  assert.match(otp, /[a-z]/);
  assert.match(otp, /[A-Z]/);
  assert.match(otp, /[0-9]/);
  assert.match(otp, /[^A-Za-z0-9]/);
  assert.notEqual(otp, c.previousPassword);
  assert.equal(c.profiles.get(TARGET_ID)?.password, otp);
});

Then('the OTP audit log records {string} without storing the password', function (this: object, action: string) {
  const c = get(this);
  assert.equal(c.audit.length, 1);
  assert.equal(c.audit[0].action, action);
  assert.ok(c.lastResult?.ok);
  assert.ok(!JSON.stringify(c.audit).includes(c.lastResult.oneTimePassword));
});

Then('OTP regeneration is refused with {string} and no password is changed', function (this: object, code: string) {
  const c = get(this);
  assert.deepEqual(c.lastResult, { ok: false, error: code });
  if (c.profiles.has(TARGET_ID) && c.previousPassword) {
    assert.equal(c.profiles.get(TARGET_ID)?.password, c.previousPassword);
  }
  assert.equal(c.audit.length, 0);
});

// ---- @seed -----------------------------------------------------------------
Then('the server can record an otp_regenerated audit entry with the service role', async function () {
  const actorId = await profileIdByEmail('admin@sfs.example');
  const targetId = await profileIdByEmail('member@sfs.example');
  const rows = await queryAsServiceRole<{ id: string; action: string }>(
    `INSERT INTO public.admin_audit_log (actor_id, target_user_id, action, details)
     VALUES ($1, $2, 'otp_regenerated', '{"email":"member@sfs.example"}')
     RETURNING id, action`,
    [actorId, targetId],
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].action, 'otp_regenerated');
});
