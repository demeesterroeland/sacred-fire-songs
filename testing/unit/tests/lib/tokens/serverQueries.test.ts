// Story 8.1.2 (#708): token queries. RLS lets an admin read every token, so the settings list filters on the owner.
import { describe, expect, it } from 'vitest';
import { fakeClient } from '../../../../fixtures/supabase/fakeClient';

async function load() {
  const path = '@/lib/tokens/serverQueries';
  const mod = await import(path).catch(() => null);
  expect(mod?.listAccessTokens, 'lib/tokens/serverQueries must export listAccessTokens').toBeTypeOf('function');
  return mod as typeof import('@/lib/tokens/serverQueries');
}

const row = {
  id: 't1',
  name: 'Claude Code',
  token_prefix: 'sfs_pat_abcdefgh',
  scopes: ['songs:read'],
  created_at: '2026-12-01T10:00:00Z',
  expires_at: '2027-03-01T10:00:00Z',
  last_used_at: null,
  revoked_at: null,
};

describe('listAccessTokens', () => {
  it('reads only the owner\'s tokens, newest first, and never asks for the hash', async () => {
    const { listAccessTokens } = await load();
    const { client, calls } = fakeClient({ data: [row], error: null });

    const tokens = await listAccessTokens(client, 'owner-1');

    expect(calls.from).toBe('personal_access_tokens');
    expect(calls.eq).toContainEqual(['owner_id', 'owner-1']);
    expect(calls.order).toEqual(['created_at', { ascending: false }]);
    expect(calls.select).not.toMatch(/\*|token_hash/);
    expect(tokens).toEqual([
      {
        id: 't1',
        name: 'Claude Code',
        prefix: 'sfs_pat_abcdefgh',
        scopes: ['songs:read'],
        createdAt: '2026-12-01T10:00:00Z',
        expiresAt: '2027-03-01T10:00:00Z',
        lastUsedAt: null,
        revokedAt: null,
      },
    ]);
  });

  it('throws when the read fails, so a failure never looks like "no tokens"', async () => {
    const { listAccessTokens } = await load();
    const { client } = fakeClient({ data: null, error: { message: 'boom' } });
    await expect(listAccessTokens(client, 'owner-1')).rejects.toThrow('boom');
  });
});
