// Story 8.1.9 (#915): the admin's Server Actions are public endpoints, so they check the admin themselves too.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const sessionClient = { session: 'the admin own client' };
const access = vi.fn();
const revoke = vi.fn();
const set = vi.fn();
const revalidatePath = vi.fn();

vi.mock('next/cache', () => ({ revalidatePath: (...a: unknown[]) => revalidatePath(...a) }));
vi.mock('@/lib/supabase/server', () => ({ createClient: async () => sessionClient }));
vi.mock('@/lib/admin/serverQueries', () => ({ checkAdminAccess: () => access() }));
vi.mock('@/lib/admin/accessTokens', () => ({
  revokeAnyAccessToken: (...a: unknown[]) => revoke(...a),
  setMcpSwitch: (...a: unknown[]) => set(...a),
}));

async function load() {
  const path = '@/app/actions/adminAccessTokens';
  const mod = await import(path).catch(() => null);
  expect(mod, 'app/actions/adminAccessTokens must exist').not.toBeNull();
  return mod as typeof import('@/app/actions/adminAccessTokens');
}

const ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

beforeEach(() => {
  vi.clearAllMocks();
  access.mockResolvedValue({ authorized: true });
  revoke.mockResolvedValue(true);
  set.mockResolvedValue(true);
});

describe('adminRevokeAccessTokenAction', () => {
  it("revokes another member's token with the admin's own session", async () => {
    const { adminRevokeAccessTokenAction } = await load();
    await expect(adminRevokeAccessTokenAction(ID)).resolves.toEqual({ ok: true });
    expect(revoke).toHaveBeenCalledWith(sessionClient, ID);
    expect(revalidatePath).toHaveBeenCalledWith('/admin/access-tokens');
  });

  it.each([
    ['the caller is no admin', ID, () => access.mockResolvedValue({ authorized: false })],
    ['the id is not a uuid', 'nonsense', () => {}],
    ['no row changed', ID, () => revoke.mockResolvedValue(false)],
    ['the update fails', ID, () => revoke.mockRejectedValue(new Error('boom'))],
  ])('reports a failure when %s', async (_name, id, arrange) => {
    const { adminRevokeAccessTokenAction } = await load();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    arrange();
    await expect(adminRevokeAccessTokenAction(id)).resolves.toEqual({ ok: false });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe('setMcpSwitchAction', () => {
  it.each([true, false])('turns the switch to %s', async (on) => {
    const { setMcpSwitchAction } = await load();
    await expect(setMcpSwitchAction(on)).resolves.toEqual({ ok: true });
    expect(set).toHaveBeenCalledWith(sessionClient, on);
    expect(revalidatePath).toHaveBeenCalledWith('/admin/access-tokens');
  });

  it.each([
    ['the caller is no admin', false, () => access.mockResolvedValue({ authorized: false })],
    ['the value is not a boolean', 'false' as unknown as boolean, () => {}],
    ['the database refuses', false, () => set.mockResolvedValue(false)],
    ['the call fails', false, () => set.mockRejectedValue(new Error('boom'))],
  ])('reports a failure when %s', async (_name, on, arrange) => {
    const { setMcpSwitchAction } = await load();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    arrange();
    await expect(setMcpSwitchAction(on)).resolves.toEqual({ ok: false });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
