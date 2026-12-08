import { beforeEach, describe, expect, it, vi } from 'vitest';

const checkAdminAccess = vi.fn();
const createClient = vi.fn();
const createAdminClient = vi.fn();
const revalidatePath = vi.fn();

vi.mock('@/lib/admin/serverQueries', () => ({ checkAdminAccess: () => checkAdminAccess() }));
vi.mock('@/lib/supabase/server', () => ({ createClient: () => createClient() }));
vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => createAdminClient() }));
vi.mock('next/cache', () => ({ revalidatePath: (p: string) => revalidatePath(p) }));

import { reactivateUserAction, suspendUserAction } from '@/app/actions/userSuspension';

const ADMIN = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const MEMBER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

let rpc: ReturnType<typeof vi.fn>;
let updateUserById: ReturnType<typeof vi.fn>;
let adminRpc: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  rpc = vi.fn(async () => ({ data: null, error: null }));
  updateUserById = vi.fn(async () => ({ error: null }));
  adminRpc = vi.fn(async () => ({ data: null, error: null }));
  createClient.mockResolvedValue({ rpc });
  createAdminClient.mockReturnValue({ auth: { admin: { updateUserById } }, rpc: adminRpc });
  checkAdminAccess.mockResolvedValue({ authorized: true, user: { id: ADMIN }, profile: null });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('suspendUserAction / reactivateUserAction', () => {
  it.each([
    ['a member', { authorized: false, user: { id: MEMBER }, profile: null }],
    ['a guest', { authorized: false, user: null, profile: null }],
  ])('rejects %s without touching the database or the auth service', async (_who, access) => {
    checkAdminAccess.mockResolvedValue(access);
    expect(await suspendUserAction(MEMBER, 'reason')).toEqual({ ok: false, code: 'not_admin' });
    expect(await reactivateUserAction(MEMBER)).toEqual({ ok: false, code: 'not_admin' });
    expect(rpc).not.toHaveBeenCalled();
    expect(updateUserById).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('rejects an id that is not a uuid', async () => {
    expect(await suspendUserAction('../etc', 'reason')).toEqual({ ok: false, code: 'invalid_target' });
    expect(await suspendUserAction(undefined, 'reason')).toEqual({ ok: false, code: 'invalid_target' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('suspends as an admin and refreshes the admin pages', async () => {
    expect(await suspendUserAction(MEMBER, 'abusive')).toEqual({ ok: true });
    expect(rpc).toHaveBeenCalledWith('fn_admin_set_user_suspension', { p_target: MEMBER, p_suspend: true, p_reason: 'abusive' });
    expect(updateUserById).toHaveBeenCalledWith(MEMBER, { ban_duration: '876000h' });
    expect(revalidatePath).toHaveBeenCalledWith('/admin/users');
    expect(revalidatePath).toHaveBeenCalledWith(`/admin/users/${MEMBER}`);
  });

  it('reactivates as an admin', async () => {
    expect(await reactivateUserAction(MEMBER)).toEqual({ ok: true });
    expect(updateUserById).toHaveBeenCalledWith(MEMBER, { ban_duration: 'none' });
    expect(adminRpc).toHaveBeenCalledWith('fn_link_credited_recordings', { p_user_id: MEMBER });
  });

  it('passes on that the recordings could not be linked', async () => {
    adminRpc.mockResolvedValue({ data: null, error: { code: '55P03', message: 'x' } });
    expect(await reactivateUserAction(MEMBER)).toEqual({ ok: true, recordingsNotLinked: true });
  });

  it("refuses the admin's own account (the database says self) and does not ban", async () => {
    rpc.mockResolvedValue({ data: null, error: { code: '42501', message: 'x', hint: 'self' } });
    expect(await suspendUserAction(ADMIN, 'reason')).toEqual({ ok: false, code: 'self' });
    expect(updateUserById).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('changes nothing when the server has no secret key', async () => {
    createAdminClient.mockReturnValue(null);
    expect(await suspendUserAction(MEMBER, 'reason')).toEqual({ ok: false, code: 'not_configured' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('reports a failure instead of throwing', async () => {
    createClient.mockRejectedValue(new Error('boom'));
    expect(await suspendUserAction(MEMBER, 'reason')).toEqual({ ok: false, code: 'failed' });
  });
});
