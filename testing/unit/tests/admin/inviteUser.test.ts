import { describe, expect, it, vi } from 'vitest';
import {
  INVITABLE_ROLES,
  generateOneTimePassword,
  inviteOrCreateUser,
  validateInviteInput,
  type InviteDeps,
} from '@/lib/admin/inviteUser';

/**
 * Story 3.6.2 (#275): invite or create a user with a role. The core takes its collaborators
 * (admin check, server-only secret-key client) as arguments, so the rules run here without a server.
 */
function fakeAdmin(opts: { existing?: boolean; createdId?: string; roleRows?: number; authError?: { code?: string; message: string } } = {}) {
  const inserted: Array<{ table: string; row: Record<string, unknown> }> = [];
  const updates: Array<Record<string, unknown>> = [];
  const id = opts.createdId ?? 'new-user-id';
  const result = opts.authError
    ? { data: { user: null }, error: opts.authError }
    : { data: { user: { id } }, error: null };
  const client = {
    auth: {
      admin: {
        inviteUserByEmail: vi.fn(async () => result),
        createUser: vi.fn(async () => result),
        deleteUser: vi.fn(async () => ({ data: null, error: null })),
      },
    },
    from: vi.fn((table: string) => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: opts.existing ? { id: 'someone' } : null, error: null }) }),
      }),
      update: (patch: Record<string, unknown>) => ({
        eq: () => ({
          select: async () => {
            updates.push(patch);
            return { data: Array.from({ length: opts.roleRows ?? 1 }, () => ({ id })), error: null };
          },
        }),
      }),
      insert: async (row: Record<string, unknown>) => {
        inserted.push({ table, row });
        return { error: null };
      },
    })),
  };
  return { client, inserted, updates };
}

function deps({ admin, ...over }: Partial<Omit<InviteDeps, 'admin'>> & { admin?: ReturnType<typeof fakeAdmin> } = {}): { d: InviteDeps; fake: ReturnType<typeof fakeAdmin> } {
  const fake = admin ?? fakeAdmin();
  return {
    fake,
    d: {
      access: async () => ({ authorized: true, user: { id: 'admin-id' } }),
      admin: fake.client as unknown as InviteDeps['admin'],
      redirectTo: 'https://songs.example/auth/finish-registration',
      now: () => new Date('2026-12-05T12:00:00Z'),
      generatePassword: () => 'one-time-pass',
      ...over,
    },
  };
}

describe('validateInviteInput', () => {
  it('normalises the e-mail and accepts the three roles', () => {
    expect(INVITABLE_ROLES).toEqual(['member', 'gatekeeper', 'admin']);
    expect(validateInviteInput({ email: '  New.Person@Example.com ', role: 'gatekeeper' })).toEqual({
      ok: true,
      email: 'new.person@example.com',
      role: 'gatekeeper',
    });
  });

  it.each(['', 'nope', 'a@b', 'a b@c.com', '@c.com', 'a@@c.com', 42, null, undefined])('rejects the e-mail %j', (email) => {
    expect(validateInviteInput({ email, role: 'member' })).toEqual({ ok: false, error: 'invalidEmail' });
  });

  it.each(['expert', 'musician', 'root', '', null, undefined, 7])('rejects the role %j', (role) => {
    expect(validateInviteInput({ email: 'a@b.example', role })).toEqual({ ok: false, error: 'invalidRole' });
  });
});

describe('generateOneTimePassword', () => {
  it('is long, random and URL-safe', () => {
    const a = generateOneTimePassword();
    expect(a).toMatch(/^[A-Za-z0-9_-]{16,}$/);
    expect(generateOneTimePassword()).not.toBe(a);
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
        row: { actor_id: 'admin-id', action: 'user.invited', target_user_id: 'new-user-id', details: { role: 'member', email: 'new.person@example.com' } },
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
    expect(fake.inserted[0].row.action).toBe('user.created');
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
