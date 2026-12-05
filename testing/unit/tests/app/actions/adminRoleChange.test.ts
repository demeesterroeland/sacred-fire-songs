// Story 3.6.4 (#277): role change wrapper, server action and audit-log query (L2, Supabase doubled).
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeSupabase, type FakeSupabaseState } from '../../../../support/fakeSupabase';
import { changeUserRole, isAssignableRole, roleChangeReason } from '@/lib/admin/roleChange';
import { fetchAdminUserAuditLog } from '@/lib/admin/userQueries';

const ADMIN = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
const MEMBER = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

describe('roleChangeReason', () => {
  it.each([
    [{ code: '42501', message: 'Only admins can change roles' }, 'forbidden'],
    [{ code: 'P0001', message: 'You cannot change your own role' }, 'self'],
    [{ code: 'P0001', message: 'At least one active admin is required' }, 'last_admin'],
    [{ code: 'P0002', message: 'User not found' }, 'not_found'],
    [{ code: '22P02', message: 'invalid input value for enum user_role' }, 'invalid'],
    [{ code: '22023', message: 'A user and a role are required' }, 'invalid'],
    [{ code: 'XX000', message: 'boom' }, 'error'],
    [{ code: 'P0001', message: 'something else' }, 'error'],
  ] as const)('%j → %s', (error, reason) => {
    expect(roleChangeReason(error)).toBe(reason);
  });
});

describe('isAssignableRole', () => {
  it.each(['member', 'expert', 'gatekeeper', 'admin'])('accepts %s', (role) => {
    expect(isAssignableRole(role)).toBe(true);
  });
  it.each(['musician', 'root', '', null, undefined, 3])('rejects %s', (role) => {
    expect(isAssignableRole(role)).toBe(false);
  });
});

describe('changeUserRole', () => {
  it('calls admin_set_user_role and reports a change', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    expect(await changeUserRole({ rpc } as never, MEMBER, 'gatekeeper')).toEqual({ ok: true, changed: true });
    expect(rpc).toHaveBeenCalledWith('admin_set_user_role', { target_user: MEMBER, new_role: 'gatekeeper' });
  });

  it('reports no change when the user already has the role', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null });
    expect(await changeUserRole({ rpc } as never, MEMBER, 'member')).toEqual({ ok: true, changed: false });
  });

  it('maps a database refusal to a reason', async () => {
    const rpc = vi
      .fn()
      .mockResolvedValue({ data: null, error: { code: 'P0001', message: 'At least one active admin is required' } });
    expect(await changeUserRole({ rpc } as never, ADMIN, 'member')).toEqual({ ok: false, reason: 'last_admin' });
  });
});

// --- server action -------------------------------------------------------------------------
const revalidatePath = vi.fn();
vi.mock('next/cache', () => ({ revalidatePath: (...args: unknown[]) => revalidatePath(...args) }));

let state: FakeSupabaseState;
const rpc = vi.fn();
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ ...createFakeSupabase(state).client, rpc }),
}));

import { changeUserRoleAction } from '@/app/actions/adminUserRole';

function profile(id: string, role: string) {
  return { id, email: `${role}@sfs.example`, role, full_name: null, avatar_url: null, created_at: '2026-01-01T00:00:00Z', last_seen_at: null };
}

beforeEach(() => {
  vi.clearAllMocks();
  state = {
    authUser: { id: ADMIN },
    tables: { profiles: [profile(ADMIN, 'admin'), profile(MEMBER, 'member')] },
  };
  rpc.mockResolvedValue({ data: true, error: null });
});

describe('changeUserRoleAction', () => {
  it('changes the role and revalidates the list and the detail page', async () => {
    expect(await changeUserRoleAction(MEMBER, 'gatekeeper')).toEqual({ ok: true, changed: true });
    expect(rpc).toHaveBeenCalledWith('admin_set_user_role', { target_user: MEMBER, new_role: 'gatekeeper' });
    expect(revalidatePath).toHaveBeenCalledWith('/admin/users');
    expect(revalidatePath).toHaveBeenCalledWith(`/admin/users/${MEMBER}`);
  });

  it('rejects malformed input before touching the database', async () => {
    expect(await changeUserRoleAction('nope', 'admin')).toEqual({ ok: false, reason: 'invalid' });
    expect(await changeUserRoleAction(MEMBER, 'musician')).toEqual({ ok: false, reason: 'invalid' });
    expect(await changeUserRoleAction(MEMBER, undefined)).toEqual({ ok: false, reason: 'invalid' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each(['member', 'gatekeeper'])('rejects a %s caller', async (role) => {
    state.authUser = { id: MEMBER };
    state.tables.profiles = [profile(ADMIN, 'admin'), profile(MEMBER, role)];
    expect(await changeUserRoleAction(ADMIN, 'member')).toEqual({ ok: false, reason: 'forbidden' });
    expect(rpc).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('rejects a signed-out caller', async () => {
    state.authUser = null;
    expect(await changeUserRoleAction(MEMBER, 'admin')).toEqual({ ok: false, reason: 'forbidden' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('rejects an admin changing their own role without calling the database', async () => {
    expect(await changeUserRoleAction(ADMIN, 'member')).toEqual({ ok: false, reason: 'self' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('passes a database refusal on as a reason and does not revalidate', async () => {
    rpc.mockResolvedValue({ data: null, error: { code: 'P0001', message: 'At least one active admin is required' } });
    expect(await changeUserRoleAction(MEMBER, 'member')).toEqual({ ok: false, reason: 'last_admin' });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it('returns an error instead of throwing', async () => {
    rpc.mockRejectedValue(new Error('network'));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await changeUserRoleAction(MEMBER, 'admin')).toEqual({ ok: false, reason: 'error' });
    log.mockRestore();
  });
});

// --- audit log query -----------------------------------------------------------------------
describe('fetchAdminUserAuditLog', () => {
  const audit = (id: string, at: string, actor: string | null, details: object = {}) => ({
    id,
    actor_id: actor,
    target_user_id: MEMBER,
    action: 'role_changed',
    details,
    created_at: at,
  });

  it('lists the history of one user newest first with the actor name', async () => {
    state.tables.profiles = [{ ...profile(ADMIN, 'admin'), full_name: 'Ada Admin' }, profile(MEMBER, 'member')];
    state.tables.admin_audit_log = [
      audit('1', '2026-12-01T10:00:00Z', ADMIN, { old_role: 'member', new_role: 'gatekeeper' }),
      audit('2', '2026-12-02T10:00:00Z', ADMIN, { old_role: 'gatekeeper', new_role: 'expert' }),
      { ...audit('3', '2026-12-03T10:00:00Z', ADMIN), target_user_id: ADMIN },
    ];
    const entries = await fetchAdminUserAuditLog(createFakeSupabase(state).client, MEMBER);
    expect(entries?.map((e) => e.id)).toEqual(['2', '1']);
    expect(entries?.[0]).toMatchObject({ actor_name: 'Ada Admin', details: { old_role: 'gatekeeper', new_role: 'expert' } });
  });

  it('shows no actor name once the actor account is gone', async () => {
    state.tables.admin_audit_log = [audit('1', '2026-12-01T10:00:00Z', null)];
    const entries = await fetchAdminUserAuditLog(createFakeSupabase(state).client, MEMBER);
    expect(entries?.[0]).toMatchObject({ actor_id: null, actor_name: null });
  });

  it('returns null for a non-admin and reads nothing', async () => {
    state.authUser = { id: MEMBER };
    const fake = createFakeSupabase(state);
    expect(await fetchAdminUserAuditLog(fake.client, MEMBER)).toBeNull();
    expect(fake.selects.some((s) => s.table === 'admin_audit_log')).toBe(false);
  });
});
