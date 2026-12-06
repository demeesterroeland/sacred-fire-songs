// Story 8.1.2 (#708): the Server Actions behind the Access tokens settings tab.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const getUser = vi.fn();
const rpc = vi.fn();
const revalidatePath = vi.fn();
let mcp = true;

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
});
