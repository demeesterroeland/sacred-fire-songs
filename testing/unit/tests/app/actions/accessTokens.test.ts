// Story 8.1.2 (#708): the Server Actions behind the Access tokens settings tab.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const getUser = vi.fn();
const rpc = vi.fn();
const revalidatePath = vi.fn();
let mcp = true;
const revoke = vi.fn();
vi.mock('@/lib/tokens/serverQueries', () => ({ revokeAccessToken: (...a: unknown[]) => revoke(...a) }));

vi.mock('next/cache', () => ({ revalidatePath: (...a: unknown[]) => revalidatePath(...a) }));
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser }, rpc }),
}));
vi.mock('@/lib/mcp/enabled', () => ({ effectiveFeatures: () => ({ mcp }) }));

async function loadActions() {
  const path = '@/app/actions/accessTokens';
  const mod = await import(path).catch(() => null);
  expect(mod?.createAccessTokenAction, 'app/actions/accessTokens must export createAccessTokenAction').toBeTypeOf('function');
  return mod as typeof import('@/app/actions/accessTokens');
}

const input = { name: '  Claude Code ', scopes: ['songs:read'], expiresInDays: 90 };

beforeEach(() => {
  vi.clearAllMocks();
  mcp = true;
  getUser.mockResolvedValue({ data: { user: { id: 'owner-1' } } });
  rpc.mockResolvedValue({ data: 'sfs_pat_plain', error: null });
});

describe('createAccessTokenAction', () => {
  it('creates the token through fn_create_pat and returns it once', async () => {
    const { createAccessTokenAction } = await loadActions();

    await expect(createAccessTokenAction(input)).resolves.toEqual({ ok: true, token: 'sfs_pat_plain' });

    expect(rpc).toHaveBeenCalledWith('fn_create_pat', {
      p_name: 'Claude Code',
      p_scopes: ['songs:read'],
      p_expires_in_days: 90,
    });
    expect(revalidatePath).toHaveBeenCalledWith('/account/settings');
  });

  it.each([
    ['MCP is off', () => (mcp = false), input, 'unavailable'],
    ['nobody is signed in', () => getUser.mockResolvedValue({ data: { user: null } }), input, 'unavailable'],
    ['the name is blank', () => {}, { ...input, name: '   ' }, 'invalid'],
    ['the name is too long', () => {}, { ...input, name: 'x'.repeat(101) }, 'invalid'],
    ['no scope is chosen', () => {}, { ...input, scopes: [] }, 'invalid'],
    ['a scope is not offered yet', () => {}, { ...input, scopes: ['songs:write'] }, 'invalid'],
    ['the expiry is not 30, 90 or 365 days', () => {}, { ...input, expiresInDays: 7 }, 'invalid'],
    ['the input is not an object', () => {}, null, 'invalid'],
  ])('creates nothing when %s', async (_name, arrange, bad, error) => {
    const { createAccessTokenAction } = await loadActions();
    arrange();
    await expect(createAccessTokenAction(bad as never)).resolves.toEqual({ ok: false, error });
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each([
    [{ message: 'x', hint: 'active_token_limit' }, 'limit'],
    [{ message: 'x', hint: 'account_not_active' }, 'inactive'],
    [{ message: 'x', hint: 'mcp_switched_off' }, 'switchedOff'],
    [{ message: 'x' }, 'failed'],
  ])('names the database refusal %o', async (dbError, error) => {
    const { createAccessTokenAction } = await loadActions();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    rpc.mockResolvedValue({ data: null, error: dbError });
    await expect(createAccessTokenAction(input)).resolves.toEqual({ ok: false, error });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe('revokeAccessTokenAction', () => {
  const ID = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13';

  async function loadRevoke() {
    const mod = (await loadActions()) as Record<string, unknown>;
    expect(mod.revokeAccessTokenAction, 'must export revokeAccessTokenAction').toBeTypeOf('function');
    return mod.revokeAccessTokenAction as typeof import('@/app/actions/accessTokens').revokeAccessTokenAction;
  }

  it('revokes the signed-in member\'s token', async () => {
    const revokeAccessTokenAction = await loadRevoke();
    revoke.mockResolvedValue(true);
    await expect(revokeAccessTokenAction(ID)).resolves.toEqual({ ok: true });
    expect(revoke).toHaveBeenCalledWith(expect.anything(), 'owner-1', ID);
    expect(revalidatePath).toHaveBeenCalledWith('/account/settings');
  });

  it('can still revoke while MCP is switched off', async () => {
    const revokeAccessTokenAction = await loadRevoke();
    mcp = false;
    revoke.mockResolvedValue(true);
    await expect(revokeAccessTokenAction(ID)).resolves.toEqual({ ok: true });
  });

  it.each([
    ['the id is not a uuid', ID.slice(1), () => {}],
    ['nobody is signed in', ID, () => getUser.mockResolvedValue({ data: { user: null } })],
    ['no row changed', ID, () => revoke.mockResolvedValue(false)],
    ['the update fails', ID, () => revoke.mockRejectedValue(new Error('suspended'))],
  ])('reports a failure when %s', async (_name, id, arrange) => {
    const revokeAccessTokenAction = await loadRevoke();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    revoke.mockResolvedValue(true);
    arrange();
    await expect(revokeAccessTokenAction(id)).resolves.toEqual({ ok: false });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
