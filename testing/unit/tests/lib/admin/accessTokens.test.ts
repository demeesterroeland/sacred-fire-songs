// Story 8.1.9 (#915): an admin lists and revokes every member's tokens and turns the global MCP switch.
import { describe, expect, it, vi } from 'vitest';
import { fakeClient } from '../../../../fixtures/supabase/fakeClient';

async function load() {
  const path = '@/lib/admin/accessTokens';
  const mod = await import(path).catch(() => null);
  expect(mod?.fetchAdminAccessTokens, 'lib/admin/accessTokens must export fetchAdminAccessTokens').toBeTypeOf('function');
  return mod as typeof import('@/lib/admin/accessTokens');
}

const row = (id: string, owner: { full_name: string | null; email: string }) => ({
  id,
  owner_id: 'member-1',
  owner,
  name: 'Cursor',
  token_prefix: 'sfs_pat_abcdefgh',
  scopes: ['songs:read'],
  created_at: '2026-12-01T10:00:00Z',
  expires_at: '2027-03-01T10:00:00Z',
  last_used_at: '2026-12-02T10:00:00Z',
  revoked_at: null,
});

describe('fetchAdminAccessTokens', () => {
  it("reads every member's tokens with their owner, newest first, and never the hash", async () => {
    const { fetchAdminAccessTokens } = await load();
    const { client, calls } = fakeClient({ data: [row('t1', { full_name: 'Mia', email: 'mia@sfs.example' })], error: null });

    await expect(fetchAdminAccessTokens(client, 1)).resolves.toEqual({
      hasNext: false,
      rows: [
        {
          id: 't1',
          owner: { id: 'member-1', name: 'Mia' },
          name: 'Cursor',
          prefix: 'sfs_pat_abcdefgh',
          scopes: ['songs:read'],
          createdAt: '2026-12-01T10:00:00Z',
          expiresAt: '2027-03-01T10:00:00Z',
          lastUsedAt: '2026-12-02T10:00:00Z',
          revokedAt: null,
        },
      ],
    });
    expect(calls.from).toBe('personal_access_tokens');
    expect(calls.select).not.toMatch(/\*|token_hash/);
    expect(calls.eq).toEqual([]);
  });

  it('names an owner without a name by their address', async () => {
    const { fetchAdminAccessTokens } = await load();
    const { client } = fakeClient({ data: [row('t1', { full_name: null, email: 'mia@sfs.example' })], error: null });
    expect((await fetchAdminAccessTokens(client, 1))?.rows[0].owner.name).toBe('mia@sfs.example');
  });

  it('reads one page of 50 and says whether there is more', async () => {
    const { fetchAdminAccessTokens } = await load();
    const rows = Array.from({ length: 51 }, (_, i) => row(`t${i}`, { full_name: 'Mia', email: 'mia@sfs.example' }));
    const { client, calls } = fakeClient({ data: rows, error: null });

    const page = await fetchAdminAccessTokens(client, 2);

    expect(calls.range).toEqual([50, 100]);
    // Tokens made at the same moment keep one order, so no page repeats or skips one.
    expect(calls.orders).toEqual([['created_at', { ascending: false }], ['id']]);
    expect(page?.rows).toHaveLength(50);
    expect(page?.hasNext).toBe(true);
  });

  it('answers null when the read fails, so a failure never looks like "no tokens"', async () => {
    const { fetchAdminAccessTokens } = await load();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { client } = fakeClient({ data: null, error: { message: 'boom' } });
    await expect(fetchAdminAccessTokens(client, 1)).resolves.toBeNull();
  });
});

describe('revokeAnyAccessToken', () => {
  it('revokes an active token whoever owns it', async () => {
    const { revokeAnyAccessToken } = await load();
    const { client, calls } = fakeClient({ data: { id: 't1' }, error: null });

    await expect(revokeAnyAccessToken(client, 't1')).resolves.toBe(true);

    expect(Object.keys(calls.update ?? {})).toEqual(['revoked_at']);
    expect(calls.eq).toEqual([['id', 't1']]);
    expect(calls.is).toEqual([['revoked_at', null]]);
    expect(calls.select).toBe('id');
  });

  it('says false when no row changed', async () => {
    const { revokeAnyAccessToken } = await load();
    const { client } = fakeClient({ data: null, error: null });
    await expect(revokeAnyAccessToken(client, 't1')).resolves.toBe(false);
  });
});

describe('the global switch', () => {
  it.each([true, false])('is read as %s', async (value) => {
    const { fetchMcpSwitch } = await load();
    const { client, calls } = fakeClient({ data: value, error: null });
    await expect(fetchMcpSwitch(client)).resolves.toBe(value);
    expect(calls.rpc).toEqual(['fn_mcp_switched_on']);
  });

  it('is unknown, not off, when it cannot be read', async () => {
    const { fetchMcpSwitch } = await load();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { client } = fakeClient({ data: null, error: { message: 'boom' } });
    await expect(fetchMcpSwitch(client)).resolves.toBeNull();
  });

  it('is set through the database function that checks the admin', async () => {
    const { setMcpSwitch } = await load();
    const { client, calls } = fakeClient({ data: null, error: null });
    await expect(setMcpSwitch(client, false)).resolves.toBe(true);
    expect(calls.rpc).toEqual(['fn_admin_set_mcp_switch', { p_on: false }]);
  });

  it('reports a refusal', async () => {
    const { setMcpSwitch } = await load();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { client } = fakeClient({ data: null, error: { message: 'Only admins can switch MCP on or off' } });
    await expect(setMcpSwitch(client, true)).resolves.toBe(false);
  });
});
