import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Story 3.6.11 (#766): admin regenerates a one-time password for an existing active user.
 * Pure rules live in `lib/admin/regenerateOtp.ts`; server action wrapper in `lib/actions/adminUsers.ts`.
 */
const ADMIN_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const TARGET_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

type ProfileFixture = { id: string; email: string; status: 'active' | 'suspended' } | null;

function fakeAdmin(
  opts: {
    profile?: ProfileFixture;
    lookupError?: boolean;
    authError?: { code?: string; status?: number; message: string };
    authThrows?: boolean;
    auditError?: boolean;
  } = {},
) {
  const inserted: Array<{ table: string; row: Record<string, unknown> }> = [];
  const profile =
    opts.profile !== undefined ? opts.profile : { id: TARGET_ID, email: 'member@sfs.example', status: 'active' as const };
  const updateUserById = vi.fn(async (id: string, attrs: { password: string }) => {
    if (opts.authThrows) throw new Error('network error');
    if (opts.authError) return { data: { user: null }, error: opts.authError };
    return { data: { user: { id, ...attrs } }, error: null };
  });

  const client = {
    auth: {
      admin: {
        updateUserById,
      },
    },
    from: vi.fn((table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () =>
            opts.lookupError ? { data: null, error: { message: 'lookup failed' } } : { data: profile, error: null },
        }),
      }),
      insert: async (row: Record<string, unknown>) => {
        if (opts.auditError) return { error: { message: 'audit failed' } };
        inserted.push({ table, row });
        return { error: null };
      },
    })),
  };

  return { client, updateUserById, inserted };
}

async function loadCore() {
  const path = '@/lib/admin/regenerateOtp';
  const mod = await import(path).catch(() => null);
  expect(mod?.regenerateUserOtp, 'lib/admin/regenerateOtp must export regenerateUserOtp').toBeTypeOf('function');
  return mod as {
    regenerateUserOtp: (
      deps: {
        access: () => Promise<{ authorized: boolean; user: { id: string } | null }>;
        admin: unknown;
        generatePassword?: () => string;
      },
      targetUserId: unknown,
    ) => Promise<Record<string, unknown>>;
  };
}

describe('regenerateUserOtp', () => {
  it('generates a strict one-time password, updates auth user, and writes audit log without the password', async () => {
    const { regenerateUserOtp } = await loadCore();
    const fake = fakeAdmin();
    const result = await regenerateUserOtp(
      {
        access: async () => ({ authorized: true, user: { id: ADMIN_ID } }),
        admin: fake.client,
      },
      TARGET_ID,
    );

    expect(result.ok).toBe(true);
    expect(result.userId).toBe(TARGET_ID);
    expect(result.email).toBe('member@sfs.example');
    const otp = result.oneTimePassword as string;
    expect(otp.length).toBeGreaterThanOrEqual(20);
    expect(otp).toMatch(/[a-z]/);
    expect(otp).toMatch(/[A-Z]/);
    expect(otp).toMatch(/[0-9]/);
    expect(otp).toMatch(/[^A-Za-z0-9]/);

    expect(fake.updateUserById).toHaveBeenCalledTimes(1);
    expect(fake.updateUserById).toHaveBeenCalledWith(TARGET_ID, {
      password: otp,
      // #719: password and flag in ONE call, so a regenerated one-time password never exists without the flag.
      app_metadata: { must_change_password: true },
    });
    expect(fake.inserted).toEqual([
      {
        table: 'admin_audit_log',
        row: {
          actor_id: ADMIN_ID,
          action: 'otp_regenerated',
          target_user_id: TARGET_ID,
          details: { email: 'member@sfs.example' },
        },
      },
    ]);
    expect(JSON.stringify(fake.inserted)).not.toContain(otp);
  });

  it('refuses a non-admin caller before touching auth or profiles', async () => {
    const { regenerateUserOtp } = await loadCore();
    const fake = fakeAdmin();
    const result = await regenerateUserOtp(
      {
        access: async () => ({ authorized: false, user: { id: 'someone' } }),
        admin: fake.client,
      },
      TARGET_ID,
    );
    expect(result).toEqual({ ok: false, error: 'unauthorized' });
    expect(fake.updateUserById).not.toHaveBeenCalled();
    expect(fake.inserted).toHaveLength(0);
  });

  it('refuses self-reset and suspended target accounts', async () => {
    const { regenerateUserOtp } = await loadCore();
    const selfFake = fakeAdmin();
    expect(
      await regenerateUserOtp(
        { access: async () => ({ authorized: true, user: { id: ADMIN_ID } }), admin: selfFake.client },
        ADMIN_ID,
      ),
    ).toEqual({ ok: false, error: 'self' });
    expect(selfFake.updateUserById).not.toHaveBeenCalled();

    const suspendedFake = fakeAdmin({
      profile: { id: TARGET_ID, email: 'member@sfs.example', status: 'suspended' },
    });
    expect(
      await regenerateUserOtp(
        { access: async () => ({ authorized: true, user: { id: ADMIN_ID } }), admin: suspendedFake.client },
        TARGET_ID,
      ),
    ).toEqual({ ok: false, error: 'suspended' });
    expect(suspendedFake.updateUserById).not.toHaveBeenCalled();
  });

  it('returns notFound for invalid UUIDs or missing profiles, and notConfigured without admin client', async () => {
    const { regenerateUserOtp } = await loadCore();
    const fake = fakeAdmin({ profile: null });
    expect(
      await regenerateUserOtp(
        { access: async () => ({ authorized: true, user: { id: ADMIN_ID } }), admin: fake.client },
        'not-a-uuid',
      ),
    ).toEqual({ ok: false, error: 'notFound' });
    expect(
      await regenerateUserOtp(
        { access: async () => ({ authorized: true, user: { id: ADMIN_ID } }), admin: fake.client },
        TARGET_ID,
      ),
    ).toEqual({ ok: false, error: 'notFound' });
    expect(
      await regenerateUserOtp(
        { access: async () => ({ authorized: true, user: { id: ADMIN_ID } }), admin: null },
        TARGET_ID,
      ),
    ).toEqual({ ok: false, error: 'notConfigured' });
    expect(fake.updateUserById).not.toHaveBeenCalled();
  });

  it('maps Auth weak_password / notFound / exceptions and audit failure without leaking', async () => {
    const { regenerateUserOtp } = await loadCore();
    const weak = fakeAdmin({ authError: { code: 'weak_password', message: 'too weak' } });
    expect(
      await regenerateUserOtp({ access: async () => ({ authorized: true, user: { id: ADMIN_ID } }), admin: weak.client }, TARGET_ID),
    ).toEqual({ ok: false, error: 'weakPassword' });
    expect(weak.inserted).toHaveLength(0);

    const missing = fakeAdmin({ authError: { code: 'user_not_found', status: 404, message: 'not found' } });
    expect(
      await regenerateUserOtp({ access: async () => ({ authorized: true, user: { id: ADMIN_ID } }), admin: missing.client }, TARGET_ID),
    ).toEqual({ ok: false, error: 'notFound' });

    const thrown = fakeAdmin({ authThrows: true });
    expect(
      await regenerateUserOtp({ access: async () => ({ authorized: true, user: { id: ADMIN_ID } }), admin: thrown.client }, TARGET_ID),
    ).toEqual({ ok: false, error: 'failed' });

    const auditFail = fakeAdmin({ auditError: true });
    expect(
      await regenerateUserOtp({ access: async () => ({ authorized: true, user: { id: ADMIN_ID } }), admin: auditFail.client }, TARGET_ID),
    ).toEqual({ ok: false, error: 'failed' });
  });

  it('exposes regenerateUserOtp server action in lib/actions/adminUsers.ts', () => {
    const src = readFileSync(join(process.cwd(), 'lib/actions/adminUsers.ts'), 'utf8');
    expect(src).toContain('export async function regenerateUserOtp(');
    expect(src).toContain('checkAdminAccess');
  });
});
