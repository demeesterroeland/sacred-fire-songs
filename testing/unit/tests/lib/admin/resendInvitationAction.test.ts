import { beforeEach, describe, expect, it, vi } from 'vitest';

/** Story 3.6.9 (#714): the server action builds the deps of `resendInvitation` and refreshes the pages. */
const ADMIN_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const TARGET_ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

const revalidatePath = vi.fn();
const checkAdminAccess = vi.fn();
const inviteUserByEmail = vi.fn();
const getUserById = vi.fn();
const insert = vi.fn();

const adminClient = {
  auth: { admin: { inviteUserByEmail, getUserById } },
  from: () => ({
    select: () => ({
      eq: () => ({ maybeSingle: async () => ({ data: { id: TARGET_ID, email: 'invitee@sfs.example', role: 'member', status: 'active' }, error: null }) }),
    }),
    insert,
  }),
};

vi.mock('next/cache', () => ({ revalidatePath: (...a: unknown[]) => revalidatePath(...a) }));
vi.mock('next/headers', () => ({ headers: async () => ({ get: () => null }) }));
vi.mock('@/lib/admin/serverQueries', () => ({ checkAdminAccess: () => checkAdminAccess() }));
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => adminClient }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('SITE_URL', 'https://sfs.example');
  vi.stubEnv('NODE_ENV', 'production');
  checkAdminAccess.mockResolvedValue({ authorized: true, user: { id: ADMIN_ID } });
  getUserById.mockResolvedValue({ data: { user: { email: 'invitee@sfs.example', invited_at: '2026-12-06T10:00:00Z' } }, error: null });
  inviteUserByEmail.mockResolvedValue({ data: { user: { id: TARGET_ID } }, error: null });
  insert.mockResolvedValue({ error: null });
});

describe('resendInvitation server action', () => {
  it('sends the link to the site of the app and refreshes the users pages', async () => {
    const { resendInvitation } = await import('@/lib/actions/adminUsers');
    expect(await resendInvitation(TARGET_ID)).toEqual({ ok: true, userId: TARGET_ID, email: 'invitee@sfs.example', auditLogged: true });
    expect(inviteUserByEmail).toHaveBeenCalledWith('invitee@sfs.example', { redirectTo: 'https://sfs.example/auth/finish-registration' });
    expect(revalidatePath).toHaveBeenCalledWith('/admin/users');
    expect(revalidatePath).toHaveBeenCalledWith(`/admin/users/${TARGET_ID}`);
  });

  it('refreshes nothing and sends nothing for a caller who is not an admin', async () => {
    checkAdminAccess.mockResolvedValue({ authorized: false, user: null });
    const { resendInvitation } = await import('@/lib/actions/adminUsers');
    expect(await resendInvitation(TARGET_ID)).toEqual({ ok: false, error: 'unauthorized' });
    expect(inviteUserByEmail).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('refreshes the detail page when the state changed meanwhile, so the stale control goes away', async () => {
    getUserById.mockResolvedValue({ data: { user: { email: 'invitee@sfs.example', invited_at: '2026-12-06T10:00:00Z', email_confirmed_at: '2026-12-06T11:00:00Z' } }, error: null });
    const { resendInvitation } = await import('@/lib/actions/adminUsers');
    expect(await resendInvitation(TARGET_ID)).toEqual({ ok: false, error: 'notInvited' });
    expect(inviteUserByEmail).not.toHaveBeenCalled();
    expect(revalidatePath).toHaveBeenCalledWith(`/admin/users/${TARGET_ID}`);
  });
});
