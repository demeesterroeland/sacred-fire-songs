import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  signOut: vi.fn(),
  request: vi.fn(),
  cancel: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: mocks.getUser, signOut: mocks.signOut } }),
}));
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => ({}) }));
vi.mock('@/lib/admin/accountDeletion', () => ({
  requestAccountDeletion: mocks.request,
  cancelAccountDeletion: mocks.cancel,
}));

import { cancelAccountDeletionAction, requestAccountDeletionAction } from '@/app/actions/accountDeletion';

const ME = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const OTHER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

beforeEach(() => {
  vi.stubEnv('CRON_SECRET', 's'.repeat(40));
  vi.stubEnv('SUPABASE_SECRET_KEY', 'key');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  mocks.getUser.mockResolvedValue({ data: { user: { id: ME } } });
  mocks.signOut.mockResolvedValue({ error: null });
  mocks.request.mockResolvedValue({ ok: true, deleteAfter: 'date' });
  mocks.cancel.mockResolvedValue({ ok: true });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  Object.values(mocks).forEach((mock) => mock.mockReset());
});

describe('requestAccountDeletionAction', () => {
  it('asks for somebody else and refreshes the admin pages', async () => {
    await expect(requestAccountDeletionAction(OTHER, 'typed')).resolves.toEqual({ ok: true, deleteAfter: 'date' });
    expect(mocks.request).toHaveBeenCalledWith(expect.objectContaining({ targetId: OTHER, confirmEmail: 'typed' }));
    expect(mocks.revalidatePath).toHaveBeenCalledWith(`/admin/users/${OTHER}`);
    expect(mocks.signOut).not.toHaveBeenCalled();
  });

  it('signs the person out after asking for their own account', async () => {
    await requestAccountDeletionAction(ME, 'typed');
    expect(mocks.signOut).toHaveBeenCalled();
  });

  it('still succeeds when signing out fails: the account is blocked', async () => {
    mocks.signOut.mockRejectedValue(new Error('banned'));
    await expect(requestAccountDeletionAction(ME, 'typed')).resolves.toMatchObject({ ok: true });
  });

  it('does not sign out after a refusal', async () => {
    mocks.request.mockResolvedValue({ ok: false, code: 'last_admin' });
    await expect(requestAccountDeletionAction(ME, 'typed')).resolves.toEqual({ ok: false, code: 'last_admin' });
    expect(mocks.signOut).not.toHaveBeenCalled();
  });

  it('is refused while nothing would ever delete the account', async () => {
    vi.stubEnv('CRON_SECRET', '');
    await expect(requestAccountDeletionAction(OTHER, 'typed')).resolves.toEqual({ ok: false, code: 'not_configured' });
    expect(mocks.request).not.toHaveBeenCalled();
  });

  it('is refused for a guest, and for a target that is no id', async () => {
    await expect(requestAccountDeletionAction({ id: OTHER }, 'typed')).resolves.toEqual({ ok: false, code: 'not_found' });
    mocks.getUser.mockResolvedValue({ data: { user: null } });
    await expect(requestAccountDeletionAction(OTHER, 'typed')).resolves.toEqual({ ok: false, code: 'not_allowed' });
    expect(mocks.request).not.toHaveBeenCalled();
  });

  it('answers "failed" when something throws', async () => {
    mocks.request.mockRejectedValue(new Error('network'));
    await expect(requestAccountDeletionAction(OTHER, 'typed')).resolves.toEqual({ ok: false, code: 'failed' });
  });
});

describe('cancelAccountDeletionAction', () => {
  it('undoes it, also when the scheduler secret was removed since', async () => {
    vi.stubEnv('CRON_SECRET', '');
    await expect(cancelAccountDeletionAction(OTHER)).resolves.toEqual({ ok: true });
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/admin/users');
  });

  it('is refused for a guest', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } });
    await expect(cancelAccountDeletionAction(OTHER)).resolves.toEqual({ ok: false, code: 'not_allowed' });
    expect(mocks.cancel).not.toHaveBeenCalled();
  });
});
