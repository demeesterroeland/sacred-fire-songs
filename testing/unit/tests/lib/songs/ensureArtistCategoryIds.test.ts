// Story 7.1.12 / D1.5 (#751): saving a song never drops an artist silently. The artists are found or created by
// the database (fn_ensure_artist_categories); any failure is an error the form shows, not a shorter list.
import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { ensureArtistCategoryIds } from '@/lib/songs/artistUtils';

type Answer = { data: unknown; error: unknown };

/**
 * A Supabase stand-in: `rpc` answers with `rpcAnswer`; every table write fails and every table read finds
 * the "Artists" parent but no artist, so a client-side lookup-and-insert can never produce an id.
 */
function fakeSupabase(rpcAnswer: Answer) {
  const tableChain = (ops: string[] = []): unknown =>
    new Proxy(() => undefined, {
      get: (_target, prop: string) => {
        if (prop === 'then') {
          const answer: Answer = ops.includes('insert')
            ? { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint' } }
            : ops.includes('ilike')
              ? { data: null, error: null }
              : { data: { id: 'artists-parent' }, error: null };
          return (resolve: (v: Answer) => void) => resolve(answer);
        }
        return () => tableChain([...ops, prop]);
      },
    });
  const rpc = vi.fn(async () => rpcAnswer);
  const from = vi.fn(() => tableChain());
  return { client: { rpc, from } as unknown as SupabaseClient, rpc, from };
}

describe('ensureArtistCategoryIds', () => {
  it('returns the category ids the database found or created, one per artist, in order', async () => {
    const { client, rpc } = fakeSupabase({ data: ['id-anna', 'id-ben'], error: null });
    await expect(ensureArtistCategoryIds(client, ['Anna Lee', 'Ben_Cruz'])).resolves.toEqual(['id-anna', 'id-ben']);
    expect(rpc).toHaveBeenCalledWith('fn_ensure_artist_categories', { p_names: ['Anna Lee', 'Ben_Cruz'] });
  });

  it('rejects instead of dropping an artist the database could not save', async () => {
    const { client } = fakeSupabase({
      data: null,
      error: { code: 'P0001', hint: 'sfs_artist_not_saved', message: 'The artist "José" could not be saved' },
    });
    await expect(ensureArtistCategoryIds(client, ['José'])).rejects.toMatchObject({ code: 'sfs_artist_not_saved' });
  });

  it.each([
    ['an expired session', { code: 'PGRST301', message: 'JWT expired' }],
    ['a refused write', { code: '42501', message: 'permission denied' }],
    ['a network failure', { message: 'TypeError: Failed to fetch' }],
  ])('passes %s through unchanged instead of calling it an unsaved artist', async (_label, cause) => {
    const { client } = fakeSupabase({ data: null, error: cause });
    await expect(ensureArtistCategoryIds(client, ['José'])).rejects.toBe(cause);
  });

  it('rejects when the database answers with fewer ids than artists', async () => {
    const { client } = fakeSupabase({ data: ['id-anna'], error: null });
    await expect(ensureArtistCategoryIds(client, ['Anna Lee', 'Ben Cruz'])).rejects.toMatchObject({
      code: 'sfs_artist_not_saved',
    });
  });

  it('asks nothing for an empty artist list', async () => {
    const { client, rpc, from } = fakeSupabase({ data: [], error: null });
    await expect(ensureArtistCategoryIds(client, ['', '  '])).resolves.toEqual([]);
    expect(rpc).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalled();
  });
});
