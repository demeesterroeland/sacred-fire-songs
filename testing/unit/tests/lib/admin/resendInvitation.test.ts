import { describe, expect, it, vi } from 'vitest';

/**
 * Story 3.6.9 (#714): an admin resends the invitation of an account that was invited by e-mail and has
 * not accepted yet. Pure rules live in `lib/admin/resendInvitation.ts`; the server action wraps them in
 * `lib/actions/adminUsers.ts`. What the auth server does for a second `inviteUserByEmail` was measured
 * on a local stack (same user id, new mail, the earlier link stops working; `email_exists` once confirmed).
 */
const ADMIN_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const TARGET_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';
const REDIRECT = 'http://localhost:3000/auth/finish-registration';

type AuthFixture = Record<string, unknown> | null;
type ProfileFixture = { id: string; email: string; role: string; status: 'active' | 'suspended' } | null;
type AuthError = { code?: string; status?: number; message: string };

const PENDING_AUTH = {
  id: TARGET_ID,
  email: 'invitee@sfs.example',
  invited_at: '2026-12-06T10:00:00Z',
  email_confirmed_at: null,
  last_sign_in_at: null,
  banned_until: null,
};

function fakeAdmin(
  opts: {
    profile?: ProfileFixture;
    authUser?: AuthFixture;
    lookupError?: boolean;
    inviteError?: AuthError;
    inviteThrows?: boolean;
    auditError?: boolean;
  } = {},
) {
  const inserted: Array<{ table: string; row: Record<string, unknown> }> = [];
  const profile =
    opts.profile !== undefined
      ? opts.profile
      : { id: TARGET_ID, email: 'invitee@sfs.example', role: 'gatekeeper', status: 'active' as const };
  const authUser = opts.authUser !== undefined ? opts.authUser : PENDING_AUTH;
  const getUserById = vi.fn(async () =>
    authUser ? { data: { user: authUser }, error: null } : { data: { user: null }, error: { code: 'user_not_found', status: 404, message: 'User not found' } },
  );
  const inviteUserByEmail = vi.fn(async (_email: string, _options: { redirectTo: string }) => {
    if (opts.inviteThrows) throw new Error('network error');
    if (opts.inviteError) return { data: { user: null }, error: opts.inviteError };
    return { data: { user: { id: TARGET_ID } }, error: null };
  });
  const deleteUser = vi.fn(async () => ({ data: { user: null }, error: null }));
  const update = vi.fn();
  const client = {
    auth: { admin: { getUserById, inviteUserByEmail, deleteUser } },
    from: vi.fn((table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () =>
            opts.lookupError ? { data: null, error: { message: 'lookup failed' } } : { data: profile, error: null },
        }),
      }),
      update,
      insert: async (row: Record<string, unknown>) => {
        if (opts.auditError) return { error: { message: 'audit failed' } };
        inserted.push({ table, row });
        return { error: null };
      },
    })),
  };
  return { client, getUserById, inviteUserByEmail, deleteUser, update, inserted };
}

async function loadCore() {
  const path = '@/lib/admin/resendInvitation';
  const mod = await import(path).catch(() => null);
  expect(mod?.resendInvitation, 'lib/admin/resendInvitation must export resendInvitation').toBeTypeOf('function');
  return mod as {
    resendInvitation: (
      deps: {
        access: () => Promise<{ authorized: boolean; user: { id: string } | null }>;
        admin: unknown;
        redirectTo: () => Promise<string | null>;
      },
      targetUserId: unknown,
    ) => Promise<Record<string, unknown>>;
  };
}

const asAdmin = (admin: unknown, redirectTo: () => Promise<string | null> = async () => REDIRECT) => ({
  access: async () => ({ authorized: true, user: { id: ADMIN_ID } }),
  admin,
  redirectTo,
});

describe('resendInvitation', () => {
  it('sends a new invitation to the invited address and records who resent it', async () => {
    const { resendInvitation } = await loadCore();
    const fake = fakeAdmin();
    const result = await resendInvitation(asAdmin(fake.client), TARGET_ID);

    expect(result).toEqual({ ok: true, userId: TARGET_ID, email: 'invitee@sfs.example', auditLogged: true });
    expect(fake.inviteUserByEmail).toHaveBeenCalledExactlyOnceWith('invitee@sfs.example', { redirectTo: REDIRECT });
    expect(fake.inserted).toEqual([
      {
        table: 'admin_audit_log',
        row: {
          actor_id: ADMIN_ID,
          action: 'user_invite_resent',
          target_user_id: TARGET_ID,
          details: { role: 'gatekeeper', email: 'invitee@sfs.example' },
        },
      },
    ]);
    // The account, its role and its profile are never touched, and nothing is deleted.
    expect(fake.update).not.toHaveBeenCalled();
    expect(fake.deleteUser).not.toHaveBeenCalled();
  });
});
