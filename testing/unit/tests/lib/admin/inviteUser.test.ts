import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ASSIGNABLE_ROLES } from '@/lib/admin/types';
import {
  generateOneTimePassword,
  inviteOrCreateUser,
  validateInviteInput,
  type InviteDeps,
} from '@/lib/admin/inviteUser';

/**
 * Story 3.6.2 (#275): invite or create a user with a role. The core takes its collaborators
 * (admin check, server-only secret-key client) as arguments, so the rules run here without a server.
 */
function fakeAdmin(
  opts: {
    existing?: boolean;
    createdId?: string;
    roleRows?: number;
    authError?: { code?: string; message: string };
    lookupError?: boolean;
    roleError?: boolean;
    auditError?: boolean;
    deleteError?: boolean;
    restoreError?: boolean;
  } = {},
) {
  const inserted: Array<{ table: string; row: Record<string, unknown> }> = [];
  const updates: Array<Record<string, unknown>> = [];
  // Story 3.6.8 (#675): what the rollback writes back, in call order together with the account removal.
  const calls: string[] = [];
  const restores: Array<{ table: string; patch: Record<string, unknown>; column: string; value: unknown }> = [];
  const removals: Array<{ table: string; filters: Record<string, unknown> }> = [];
  const id = opts.createdId ?? 'new-user-id';
  const result = opts.authError
    ? { data: { user: null }, error: opts.authError }
    : { data: { user: { id } }, error: null };
  const client = {
    auth: {
      admin: {
        inviteUserByEmail: vi.fn(async () => result),
        createUser: vi.fn(async () => result),
        deleteUser: vi.fn(async () => {
          calls.push('deleteUser');
          return { data: null, error: opts.deleteError ? { message: 'cannot delete' } : null };
        }),
      },
    },
    from: vi.fn((table: string) => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () =>
          opts.lookupError ? { data: null, error: { message: 'boom' } } : { data: opts.existing ? { id: 'someone' } : null, error: null } }),
      }),
      update: (patch: Record<string, unknown>) => ({
        eq: (column: string, value: unknown) => {
          const restore = table === 'user_recordings';
          if (restore) {
            calls.push('restoreTakes');
            restores.push({ table, patch, column, value });
          }
          return Object.assign(
            Promise.resolve({ error: restore && opts.restoreError ? { message: 'restore failed' } : null }),
            {
              select: async () => {
                updates.push(patch);
                if (opts.roleError) return { data: null, error: { message: 'update failed' } };
                return { data: Array.from({ length: opts.roleRows ?? 1 }, () => ({ id })), error: null };
              },
            },
          );
        },
      }),
      delete: () => {
        const filters: Record<string, unknown> = {};
        const chain = {
          eq: (column: string, value: unknown) => {
            filters[column] = value;
            return chain;
          },
          then: (resolve: (v: unknown) => unknown) => {
            calls.push('removeNotifications');
            removals.push({ table, filters });
            return resolve({ error: opts.restoreError ? { message: 'delete failed' } : null });
          },
        };
        return chain;
      },
      insert: async (row: Record<string, unknown>) => {
        if (opts.auditError) return { error: { message: 'audit failed' } };
        inserted.push({ table, row });
        return { error: null };
      },
    })),
  };
  return { client, inserted, updates, calls, restores, removals };
}

function deps({ admin, ...over }: Partial<Omit<InviteDeps, 'admin'>> & { admin?: ReturnType<typeof fakeAdmin> } = {}): { d: InviteDeps; fake: ReturnType<typeof fakeAdmin> } {
  const fake = admin ?? fakeAdmin();
  return {
    fake,
    d: {
      access: async () => ({ authorized: true, user: { id: 'admin-id' } }),
      admin: fake.client as unknown as InviteDeps['admin'],
      redirectTo: async () => 'https://songs.example/auth/finish-registration',
      now: () => new Date('2026-12-05T12:00:00Z'),
      generatePassword: () => 'one-time-pass',
      ...over,
    },
  };
}

describe('validateInviteInput', () => {
  it('normalises the e-mail and accepts the four roles', () => {
    expect(ASSIGNABLE_ROLES).toEqual(['member', 'expert', 'gatekeeper', 'admin']);
    expect(validateInviteInput({ email: '  New.Person@Example.com ', role: 'gatekeeper' })).toEqual({
      ok: true,
      email: 'new.person@example.com',
      role: 'gatekeeper',
    });
  });

  it.each(['', 'nope', 'a@b', 'a b@c.com', '@c.com', 'a@@c.com', 42, null, undefined])('rejects the e-mail %j', (email) => {
    expect(validateInviteInput({ email, role: 'member' })).toEqual({ ok: false, error: 'invalidEmail' });
  });

  it.each(['musician', 'root', '', null, undefined, 7])('rejects the role %j', (role) => {
    expect(validateInviteInput({ email: 'a@b.example', role })).toEqual({ ok: false, error: 'invalidRole' });
  });
});

describe('generateOneTimePassword', () => {
  it('is long and random', () => {
    const a = generateOneTimePassword();
    expect(a.length).toBeGreaterThanOrEqual(20);
    expect(generateOneTimePassword()).not.toBe(a);
  });

  // Strict auth password policies ("lower, upper, digit and symbol") must accept every generated password.
  it('always has a lower-case letter, an upper-case letter, a digit and a symbol', () => {
    for (let i = 0; i < 500; i += 1) {
      const p = generateOneTimePassword();
      expect(p).toMatch(/[a-z]/);
      expect(p).toMatch(/[A-Z]/);
      expect(p).toMatch(/[0-9]/);
      expect(p).toMatch(/[^A-Za-z0-9]/);
      expect(p).not.toMatch(/\s/);
    }
  });
});

describe('inviteOrCreateUser: invite', () => {
  it('invites by e-mail, gives the profile the chosen role and writes the audit log', async () => {
    const { d, fake } = deps();
    const res = await inviteOrCreateUser(d, 'invite', { email: 'New.Person@example.com', role: 'member' });
    expect(res).toEqual({ ok: true, mode: 'invite', userId: 'new-user-id', email: 'new.person@example.com', role: 'member' });
    expect(fake.client.auth.admin.inviteUserByEmail).toHaveBeenCalledWith('new.person@example.com', {
      redirectTo: 'https://songs.example/auth/finish-registration',
    });
    expect(fake.updates).toEqual([{ role: 'member', invited_at: '2026-12-05T12:00:00.000Z' }]);
    expect(fake.inserted).toEqual([
      {
        table: 'admin_audit_log',
        row: { actor_id: 'admin-id', action: 'user_invited', target_user_id: 'new-user-id', details: { role: 'member', email: 'new.person@example.com' } },
      },
    ]);
  });

  it('assigns the role server-side (gatekeeper)', async () => {
    const { d, fake } = deps();
    await inviteOrCreateUser(d, 'invite', { email: 'g@example.com', role: 'gatekeeper' });
    expect(fake.updates[0].role).toBe('gatekeeper');
  });
});

describe('inviteOrCreateUser: create', () => {
  it('creates a confirmed account with a one-time password returned once, never audited', async () => {
    const { d, fake } = deps();
    const res = await inviteOrCreateUser(d, 'create', { email: 'g@example.com', role: 'gatekeeper' });
    expect(res).toEqual({ ok: true, mode: 'create', userId: 'new-user-id', email: 'g@example.com', role: 'gatekeeper', oneTimePassword: 'one-time-pass' });
    expect(fake.client.auth.admin.createUser).toHaveBeenCalledWith({ email: 'g@example.com', password: 'one-time-pass', email_confirm: true });
    expect(fake.inserted[0].row.action).toBe('user_created');
    expect(JSON.stringify(fake.inserted)).not.toContain('one-time-pass');
  });
});

describe('inviteOrCreateUser: rejections create nothing', () => {
  it('rejects a non-admin before touching anything', async () => {
    const { d, fake } = deps({ access: async () => ({ authorized: false, user: { id: 'member-id' } }) });
    expect(await inviteOrCreateUser(d, 'invite', { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'unauthorized' });
    expect(await inviteOrCreateUser(d, 'create', { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'unauthorized' });
    expect(fake.client.from).not.toHaveBeenCalled();
    expect(fake.client.auth.admin.inviteUserByEmail).not.toHaveBeenCalled();
    expect(fake.client.auth.admin.createUser).not.toHaveBeenCalled();
  });

  it('rejects a signed-out caller', async () => {
    const { d } = deps({ access: async () => ({ authorized: false, user: null }) });
    expect(await inviteOrCreateUser(d, 'invite', { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'unauthorized' });
  });

  it('rejects a malformed e-mail and an unknown role', async () => {
    const { d, fake } = deps();
    expect(await inviteOrCreateUser(d, 'invite', { email: 'nope', role: 'member' })).toEqual({ ok: false, error: 'invalidEmail' });
    expect(await inviteOrCreateUser(d, 'invite', { email: 'a@b.example', role: 'root' })).toEqual({ ok: false, error: 'invalidRole' });
    expect(fake.client.auth.admin.inviteUserByEmail).not.toHaveBeenCalled();
  });

  it('rejects an e-mail that is already registered (any letter case)', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ existing: true }) });
    expect(await inviteOrCreateUser(d, 'invite', { email: 'Member@sfs.example', role: 'member' })).toEqual({ ok: false, error: 'duplicate' });
    expect(fake.client.auth.admin.inviteUserByEmail).not.toHaveBeenCalled();
  });

  it('reports a duplicate the profiles table missed (auth server says the e-mail exists)', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ authError: { code: 'email_exists', message: 'A user with this email address has already been registered' } }) });
    expect(await inviteOrCreateUser(d, 'create', { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'duplicate' });
    expect(fake.inserted).toEqual([]);
  });

  it('does not resolve the redirect target for a caller who is not an admin', async () => {
    const redirectTo = vi.fn(async () => 'https://songs.example/auth/finish-registration');
    const { d } = deps({ access: async () => ({ authorized: false, user: { id: 'member-id' } }), redirectTo });
    await inviteOrCreateUser(d, 'invite', { email: 'a@b.example', role: 'member' });
    expect(redirectTo).not.toHaveBeenCalled();
  });

  it('reports "siteNotConfigured" when there is no site URL for the invitation link', async () => {
    const { d, fake } = deps({ redirectTo: async () => null });
    expect(await inviteOrCreateUser(d, 'invite', { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'siteNotConfigured' });
    expect(fake.client.auth.admin.inviteUserByEmail).not.toHaveBeenCalled();
  });

  it('create does not need a site URL', async () => {
    const { d } = deps({ redirectTo: async () => null });
    expect((await inviteOrCreateUser(d, 'create', { email: 'a@b.example', role: 'member' })).ok).toBe(true);
  });

  it('reports a missing secret key without side effects', async () => {
    const { d } = deps();
    expect(await inviteOrCreateUser({ ...d, admin: null }, 'invite', { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'notConfigured' });
  });

  it('removes the new account when the role cannot be assigned', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ roleRows: 0 }) });
    expect(await inviteOrCreateUser(d, 'invite', { email: 'a@b.example', role: 'admin' })).toEqual({ ok: false, error: 'failed' });
    expect(fake.client.auth.admin.deleteUser).toHaveBeenCalledWith('new-user-id');
    expect(fake.inserted).toEqual([]);
  });
});

describe('inviteOrCreateUser: failures after the account exists', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('removes the account when the role update errors', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ roleError: true }) });
    expect(await inviteOrCreateUser(d, 'create', { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'failed' });
    expect(fake.client.auth.admin.deleteUser).toHaveBeenCalledWith('new-user-id');
  });

  it('removes the account when the audit entry cannot be written', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ auditError: true }) });
    expect(await inviteOrCreateUser(d, 'create', { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'failed' });
    expect(fake.client.auth.admin.deleteUser).toHaveBeenCalledWith('new-user-id');
    expect(fake.inserted).toEqual([]);
  });

  it('still answers "failed" (never a success, never the password) when the rollback itself fails', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ auditError: true, deleteError: true }) });
    const res = await inviteOrCreateUser(d, 'create', { email: 'a@b.example', role: 'member' });
    expect(res).toEqual({ ok: false, error: 'failed' });
    expect(fake.client.auth.admin.deleteUser).toHaveBeenCalledTimes(1);
  });

  // The invitation e-mail is sent by the auth server inside inviteUserByEmail, before the role and audit
  // steps: after a rollback that mail may already be on its way, but its link no longer has an account.
  it('may already have sent the invitation e-mail when it rolls back (documented behaviour)', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ auditError: true }) });
    await inviteOrCreateUser(d, 'invite', { email: 'a@b.example', role: 'member' });
    expect(fake.client.auth.admin.inviteUserByEmail).toHaveBeenCalledTimes(1);
    expect(fake.client.auth.admin.deleteUser).toHaveBeenCalledTimes(1);
  });
});

// Story 3.6.8 (#675): "Create user" confirms the address at once, so the database has already linked the
// takes that credit it. A rollback must give them back before the account goes, or the credit is lost.
describe('inviteOrCreateUser: the rollback gives credited takes back', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('puts the address back on the takes linked to the new account, and removes the notifications, before the account', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ auditError: true }) });
    expect(await inviteOrCreateUser(d, 'create', { email: '  New.Person@Example.com ', role: 'member' })).toEqual({ ok: false, error: 'failed' });
    expect(fake.restores).toEqual([
      { table: 'user_recordings', patch: { singer_email: 'new.person@example.com', singer_profile_id: null }, column: 'singer_profile_id', value: 'new-user-id' },
    ]);
    expect(fake.removals).toEqual([
      { table: 'notifications', filters: { actor_id: 'new-user-id', type: 'credited_singer_linked' } },
    ]);
    expect(fake.calls).toEqual(['restoreTakes', 'removeNotifications', 'deleteUser']);
  });

  it('does the same when the role cannot be set', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ roleError: true }) });
    await inviteOrCreateUser(d, 'create', { email: 'a@b.example', role: 'member' });
    expect(fake.calls).toEqual(['restoreTakes', 'removeNotifications', 'deleteUser']);
  });

  it('still removes the account, and logs without the address, when the restore fails', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ auditError: true, restoreError: true }) });
    expect(await inviteOrCreateUser(d, 'create', { email: 'secret.address@example.org', role: 'member' })).toEqual({ ok: false, error: 'failed' });
    expect(fake.client.auth.admin.deleteUser).toHaveBeenCalledWith('new-user-id');
    expect(fake.calls.at(-1)).toBe('deleteUser');
    const logged = JSON.stringify(errorSpy.mock.calls);
    expect(logged).toContain('restoring credited takes failed');
    expect(logged).not.toContain('secret.address');
  });

  it('leaves the takes alone for an invitation: the address is not confirmed, so nothing was linked', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ auditError: true }) });
    await inviteOrCreateUser(d, 'invite', { email: 'a@b.example', role: 'member' });
    expect(fake.calls).toEqual(['deleteUser']);
  });
});

describe('inviteOrCreateUser: errors from the services', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it('answers "failed" when the profile lookup errors, without creating anything', async () => {
    const { d, fake } = deps({ admin: fakeAdmin({ lookupError: true }) });
    expect(await inviteOrCreateUser(d, 'invite', { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'failed' });
    expect(fake.client.auth.admin.inviteUserByEmail).not.toHaveBeenCalled();
  });

  it.each(['invite', 'create'] as const)('answers "failed" for an unexpected error from the auth server (%s)', async (mode) => {
    const { d, fake } = deps({ admin: fakeAdmin({ authError: { code: 'unexpected_failure', message: 'boom' } }) });
    expect(await inviteOrCreateUser(d, mode, { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'failed' });
    expect(fake.client.auth.admin.deleteUser).not.toHaveBeenCalled();
    expect(fake.inserted).toEqual([]);
  });

  it('answers "weakPassword" when the auth server rejects the password policy', async () => {
    const { d } = deps({ admin: fakeAdmin({ authError: { code: 'weak_password', message: 'Password should contain at least one symbol' } }) });
    expect(await inviteOrCreateUser(d, 'create', { email: 'a@b.example', role: 'member' })).toEqual({ ok: false, error: 'weakPassword' });
  });
});
