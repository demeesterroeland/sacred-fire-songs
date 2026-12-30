// Story 8.1.2 (#708): revoking marks only the member's own, still active token.
import { describe, expect, it } from 'vitest';
import { fakeClient } from '../../../../fixtures/supabase/fakeClient';

async function load() {
  const mod = await import('@/lib/tokens/serverQueries');
  const fn = (mod as Record<string, unknown>).revokeAccessToken;
  expect(fn, 'lib/tokens/serverQueries must export revokeAccessToken').toBeTypeOf('function');
  return fn as typeof import('@/lib/tokens/serverQueries').revokeAccessToken;
}

describe('revokeAccessToken', () => {
  it('sets revoked_at on the owner\'s active token and nothing else', async () => {
    const revokeAccessToken = await load();
    const { client, calls } = fakeClient({ data: { id: 't1' }, error: null });

    await expect(revokeAccessToken(client, 'owner-1', 't1')).resolves.toBe(true);

    expect(calls.from).toBe('personal_access_tokens');
    expect(Object.keys(calls.update ?? {})).toEqual(['revoked_at']);
    expect(calls.eq).toContainEqual(['id', 't1']);
    expect(calls.eq).toContainEqual(['owner_id', 'owner-1']);
    // An already revoked token keeps its first revocation time.
    expect(calls.is).toContainEqual(['revoked_at', null]);
  });

  it('answers false when no row changed', async () => {
    const revokeAccessToken = await load();
    const { client } = fakeClient({ data: null, error: null });
    await expect(revokeAccessToken(client, 'owner-1', 'someone-elses')).resolves.toBe(false);
  });

  it('throws when the update fails', async () => {
    const revokeAccessToken = await load();
    const { client } = fakeClient({ data: null, error: { message: 'suspended' } });
    await expect(revokeAccessToken(client, 'owner-1', 't1')).rejects.toThrow('suspended');
  });
});
