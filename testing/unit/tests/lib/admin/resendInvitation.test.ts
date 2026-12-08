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
    invitedUserId?: string;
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
  const inviteUserByEmail = vi.fn<(email: string, options: { redirectTo: string }) => Promise<unknown>>(async () => {
    if (opts.inviteThrows) throw new Error('network error');
    if (opts.inviteError) return { data: { user: null }, error: opts.inviteError };
    return { data: { user: { id: opts.invitedUserId ?? TARGET_ID } }, error: null };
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

  describe('refuses, and sends nothing, when', () => {
    const refused = async (
      error: string,
      fake: ReturnType<typeof fakeAdmin>,
      overrides: { authorized?: boolean; target?: unknown; redirectTo?: () => Promise<string | null> } = {},
    ) => {
      const { resendInvitation } = await loadCore();
      const deps = {
        ...asAdmin(fake.client, overrides.redirectTo),
        ...(overrides.authorized === false ? { access: async () => ({ authorized: false, user: null }) } : {}),
      };
      const result = await resendInvitation(deps, 'target' in overrides ? overrides.target : TARGET_ID);
      expect(result).toEqual({ ok: false, error });
      expect(fake.inviteUserByEmail).not.toHaveBeenCalled();
      expect(fake.inserted).toEqual([]);
      expect(fake.deleteUser).not.toHaveBeenCalled();
    };

    it('the caller is not an active admin', async () => {
      await refused('unauthorized', fakeAdmin(), { authorized: false });
    });

    it('the target is not a valid id', async () => {
      await refused('notFound', fakeAdmin(), { target: 'not-a-uuid' });
    });

    it('the secret key is not configured', async () => {
      const { resendInvitation } = await loadCore();
      expect(await resendInvitation(asAdmin(null), TARGET_ID)).toEqual({ ok: false, error: 'notConfigured' });
    });

    it('the user does not exist', async () => {
      await refused('notFound', fakeAdmin({ profile: null }));
    });

    it('the profile lookup fails', async () => {
      await refused('failed', fakeAdmin({ lookupError: true }));
    });

    it('the account is suspended', async () => {
      await refused(
        'suspended',
        fakeAdmin({ profile: { id: TARGET_ID, email: 'invitee@sfs.example', role: 'member', status: 'suspended' } }),
      );
    });

    it('the auth user is banned', async () => {
      await refused('suspended', fakeAdmin({ authUser: { ...PENDING_AUTH, banned_until: '2999-01-01T00:00:00Z' } }));
    });

    it('there is no site URL to point the link at', async () => {
      await refused('siteNotConfigured', fakeAdmin(), { redirectTo: async () => null });
    });

    it('the auth user is gone', async () => {
      await refused('notFound', fakeAdmin({ authUser: null }));
    });

    it.each([
      ['has confirmed the invitation (no password chosen yet)', { email_confirmed_at: '2026-12-06T11:00:00Z' }],
      ['opened the link (confirmed and signed in by the link) without choosing a password', { email_confirmed_at: '2026-12-06T11:00:00.148Z', last_sign_in_at: '2026-12-06T11:00:00.155Z' }],
      ['has signed in', { last_sign_in_at: '2026-12-06T11:00:00Z' }],
      ['was created with a one-time password, not invited', { invited_at: null, email_confirmed_at: '2026-12-06T10:00:00Z' }],
      ['signed up by themselves and was never invited', { invited_at: null }],
    ])('the account %s', async (_name, change) => {
      await refused('notInvited', fakeAdmin({ authUser: { ...PENDING_AUTH, ...change } }));
    });
  });

  describe('when the auth server or the audit log fails', () => {
    it.each([
      ['email_exists', 'notInvited', { code: 'email_exists', status: 422, message: 'A user with this email address has already been registered' }],
      ['user_already_exists', 'notInvited', { code: 'user_already_exists', status: 422, message: 'exists' }],
      ['over_email_send_rate_limit', 'rateLimited', { code: 'over_email_send_rate_limit', status: 429, message: 'For security purposes, you can only request this after 60 seconds.' }],
      ['over_request_rate_limit', 'rateLimited', { code: 'over_request_rate_limit', status: 429, message: 'Request rate limit reached' }],
      ['a 429 without a code', 'rateLimited', { status: 429, message: 'Too many requests' }],
      ['any other error', 'failed', { code: 'unexpected_failure', status: 500, message: 'boom' }],
    ])('answers %s with %s and records nothing', async (_name, expected, inviteError) => {
      const { resendInvitation } = await loadCore();
      const fake = fakeAdmin({ inviteError });
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(await resendInvitation(asAdmin(fake.client), TARGET_ID)).toEqual({ ok: false, error: expected });
      expect(fake.inserted).toEqual([]);
      expect(fake.deleteUser).not.toHaveBeenCalled();
    });

    it('answers a thrown error with failed and records nothing', async () => {
      const { resendInvitation } = await loadCore();
      const fake = fakeAdmin({ inviteThrows: true });
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(await resendInvitation(asAdmin(fake.client), TARGET_ID)).toEqual({ ok: false, error: 'failed' });
      expect(fake.inserted).toEqual([]);
    });

    it('keeps the account and reports the mail as sent when only the audit insert fails', async () => {
      const { resendInvitation } = await loadCore();
      const fake = fakeAdmin({ auditError: true });
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(await resendInvitation(asAdmin(fake.client), TARGET_ID)).toEqual({
        ok: true,
        userId: TARGET_ID,
        email: 'invitee@sfs.example',
        auditLogged: false,
      });
      expect(fake.deleteUser).not.toHaveBeenCalled();
      expect(fake.update).not.toHaveBeenCalled();
      expect(error).toHaveBeenCalledWith('[resendInvitation] audit insert failed after the mail was sent', expect.anything());
    });

    it('answers a failing auth lookup with failed', async () => {
      const { resendInvitation } = await loadCore();
      const fake = fakeAdmin();
      fake.getUserById.mockResolvedValueOnce({ data: { user: null }, error: { code: 'unexpected_failure', status: 500, message: 'boom' } } as never);
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(await resendInvitation(asAdmin(fake.client), TARGET_ID)).toEqual({ ok: false, error: 'failed' });
      expect(fake.inviteUserByEmail).not.toHaveBeenCalled();
    });
  });
});

describe('invitationPanelState (what the detail page offers)', () => {
  const invitedProfile = { status: 'active' as const, invited_at: '2026-12-06T10:00:00Z', last_seen_at: null };

  async function load() {
    const path = '@/lib/admin/resendInvitation';
    const mod = await import(path).catch(() => null);
    expect(mod?.fetchInvitationPanelState, 'lib/admin/resendInvitation must export fetchInvitationPanelState').toBeTypeOf('function');
    return mod!.fetchInvitationPanelState as (
      admin: unknown,
      userId: string,
      profile: { status: string; invited_at?: string | null; last_seen_at: string | null },
    ) => Promise<'resendable' | 'confirmed' | null>;
  }

  it('offers the resend for an invited account that has not confirmed', async () => {
    const fetchState = await load();
    expect(await fetchState(fakeAdmin().client, TARGET_ID, invitedProfile)).toBe('resendable');
  });

  it('points to the one-time password for an account that is confirmed but has never been used', async () => {
    const fetchState = await load();
    // Opening the link signs the person in: the auth server sets last_sign_in_at together with email_confirmed_at
    // (measured), so this is what "opened the link but never chose a password" looks like.
    const opened = fakeAdmin({ authUser: { ...PENDING_AUTH, email_confirmed_at: '2026-12-06T11:00:00.148Z', last_sign_in_at: '2026-12-06T11:00:00.155Z' } });
    expect(await fetchState(opened.client, TARGET_ID, invitedProfile)).toBe('confirmed');
    const confirmed = fakeAdmin({ authUser: { ...PENDING_AUTH, email_confirmed_at: '2026-12-06T11:00:00Z' } });
    expect(await fetchState(confirmed.client, TARGET_ID, invitedProfile)).toBe('confirmed');
    // An account created with a one-time password looks the same: confirmed, never used.
    const created = fakeAdmin({ authUser: { ...PENDING_AUTH, invited_at: null, email_confirmed_at: '2026-12-06T10:00:00Z' } });
    expect(await fetchState(created.client, TARGET_ID, invitedProfile)).toBe('confirmed');
  });

  it('offers nothing for accounts that are used, suspended, banned or were never invited', async () => {
    const fetchState = await load();
    const client = fakeAdmin().client;
    expect(await fetchState(client, TARGET_ID, { ...invitedProfile, last_seen_at: '2026-12-06T12:00:00Z' })).toBeNull();
    expect(await fetchState(client, TARGET_ID, { ...invitedProfile, status: 'suspended' })).toBeNull();
    expect(await fetchState(client, TARGET_ID, { ...invitedProfile, invited_at: null })).toBeNull();
    const banned = fakeAdmin({ authUser: { ...PENDING_AUTH, banned_until: '2999-01-01T00:00:00Z' } });
    expect(await fetchState(banned.client, TARGET_ID, invitedProfile)).toBeNull();
    // Someone who finished registering (the form records `password_set`) gets no note, even before the first page view sets last_seen_at.
    const finished = fakeAdmin({
      authUser: { ...PENDING_AUTH, email_confirmed_at: '2026-12-06T11:00:00.148Z', last_sign_in_at: '2026-12-06T11:00:00.155Z', user_metadata: { password_set: true } },
    });
    expect(await fetchState(finished.client, TARGET_ID, invitedProfile)).toBeNull();
  });

  it('offers nothing without a secret-key client, or when the auth user cannot be read', async () => {
    const fetchState = await load();
    expect(await fetchState(null, TARGET_ID, invitedProfile)).toBeNull();
    expect(await fetchState(fakeAdmin({ authUser: null }).client, TARGET_ID, invitedProfile)).toBeNull();
  });

  it('reads the auth user only for an account that looks invited', async () => {
    const fetchState = await load();
    const fake = fakeAdmin();
    await fetchState(fake.client, TARGET_ID, { ...invitedProfile, last_seen_at: '2026-12-06T12:00:00Z' });
    expect(fake.getUserById).not.toHaveBeenCalled();
  });
});

describe('which address is invited, and which account answers (review of #836)', () => {
  it('invites the address of the auth user, not the one in the profile', async () => {
    const { resendInvitation } = await loadCore();
    // The sign-in address was corrected in the auth service and the profile was not updated.
    const fake = fakeAdmin({ authUser: { ...PENDING_AUTH, email: 'corrected@sfs.example' } });
    const result = await resendInvitation(asAdmin(fake.client), TARGET_ID);
    expect(fake.inviteUserByEmail).toHaveBeenCalledExactlyOnceWith('corrected@sfs.example', { redirectTo: REDIRECT });
    expect(result).toEqual({ ok: true, userId: TARGET_ID, email: 'corrected@sfs.example', auditLogged: true });
    expect(fake.inserted[0].row.details).toEqual({ role: 'gatekeeper', email: 'corrected@sfs.example' });
  });

  it('fails without inviting when the auth user has no address', async () => {
    const { resendInvitation } = await loadCore();
    const fake = fakeAdmin({ authUser: { ...PENDING_AUTH, email: undefined } });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await resendInvitation(asAdmin(fake.client), TARGET_ID)).toEqual({ ok: false, error: 'failed' });
    expect(fake.inviteUserByEmail).not.toHaveBeenCalled();
  });

  it('reports another account id as unexpected, logs it without the address, and deletes nothing', async () => {
    const { resendInvitation } = await loadCore();
    const otherId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a99';
    const fake = fakeAdmin({ invitedUserId: otherId });
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await resendInvitation(asAdmin(fake.client), TARGET_ID)).toEqual({ ok: false, error: 'unexpectedAccount' });
    // Not sent as far as the admin is told, not recorded, and the unexpected account is left for the admin to check.
    expect(fake.inserted).toEqual([]);
    expect(fake.deleteUser).not.toHaveBeenCalled();
    expect(fake.update).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledTimes(1);
    const logged = JSON.stringify(error.mock.calls);
    expect(logged).toContain(otherId);
    expect(logged).toContain(TARGET_ID);
    expect(logged).not.toContain('invitee@sfs.example');
  });
});
