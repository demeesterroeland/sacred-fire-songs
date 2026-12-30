// #962: the song list and the public song counts are the same for every guest, so they are read once and cached on the
// server (short TTL + a tag) instead of once per visitor. What reaches the cache is public rows only, read with a
// client that carries no cookie, so a private song of a signed-in user can never end up in it.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  cacheCalls: [] as { keyParts: string[]; options: { revalidate?: number | false; tags?: string[] } }[],
  cachedReads: { count: 0 },
  revalidateTag: vi.fn(),
  createSupabaseClient: vi.fn(),
  cookies: vi.fn(() => {
    throw new Error('the guest cache must not read request cookies');
  }),
}));

vi.mock('next/cache', () => ({
  // No real cache in a unit test: the wrapper just records how the function was registered.
  unstable_cache: (fn: (...args: unknown[]) => unknown, keyParts: string[], options: { revalidate?: number | false; tags?: string[] }) => {
    h.cacheCalls.push({ keyParts, options });
    return (...args: unknown[]) => {
      h.cachedReads.count += 1;
      return fn(...args);
    };
  },
  revalidateTag: h.revalidateTag,
}));
vi.mock('next/headers', () => ({ cookies: h.cookies }));
vi.mock('@supabase/supabase-js', () => ({ createClient: h.createSupabaseClient }));

import {
  GUEST_SONGS_REVALIDATE_SECONDS,
  GUEST_SONGS_TAG,
  getGuestSongs,
  getPublicSongCounts,
  invalidateGuestSongs,
  loadPublicSongCounts,
  loadPublicSongs,
} from '@/lib/songs/guestSongs';

type Row = { id: string; title: string; is_public: boolean; created_at: string; owner_id: string | null; has_chords?: boolean; has_melody?: boolean };

const ROWS: Row[] = [
  { id: 'a', title: 'Public chords', is_public: true, created_at: '2026-01-03T00:00:00+00:00', owner_id: null, has_chords: true, has_melody: false },
  { id: 'b', title: 'Private draft', is_public: false, created_at: '2026-01-02T00:00:00+00:00', owner_id: 'someone', has_chords: true, has_melody: true },
  { id: 'c', title: 'Public melody', is_public: true, created_at: '2026-01-01T00:00:00+00:00', owner_id: null, has_chords: false, has_melody: true },
];

/** A PostgREST stand-in that records every `eq` and applies it, so a missing `is_public` filter shows up in the data. */
function fakeClient(rows: Row[] = ROWS) {
  const eqs: [string, unknown][] = [];
  const make = () => {
    let selected = [...rows];
    let headCount = false;
    const q: Record<string, unknown> = {
      select: (_cols: string, opts?: { head?: boolean }) => {
        headCount = !!opts?.head;
        return q;
      },
      eq: (col: string, val: unknown) => {
        eqs.push([col, val]);
        selected = selected.filter((r) => (r as unknown as Record<string, unknown>)[col] === val);
        return q;
      },
      order: () => q,
      or: () => {
        // Keyset page after the first one: nothing is left, the list is short.
        selected = [];
        return q;
      },
      limit: () => q,
      then: (resolve: (r: unknown) => unknown) =>
        resolve(headCount ? { count: selected.length, error: null } : { data: selected, error: null }),
    };
    return q;
  };
  return { client: { from: () => make() } as never, eqs };
}

beforeEach(() => {
  h.revalidateTag.mockClear();
  h.createSupabaseClient.mockReset();
  h.cookies.mockClear();
  h.cachedReads.count = 0;
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('loadPublicSongs', () => {
  it('asks for public songs only, whatever the client may read', async () => {
    const { client, eqs } = fakeClient();
    const songs = await loadPublicSongs(client);
    expect(eqs).toContainEqual(['is_public', true]);
    expect(songs.map((s) => s.id)).toEqual(['a', 'c']);
  });

  it('maps rows without anything personal: no favourite flag set', async () => {
    const { client } = fakeClient();
    const songs = await loadPublicSongs(client);
    expect(songs.length).toBeGreaterThan(0);
    expect(songs.every((s) => s.isFavorite === false)).toBe(true);
  });

  it('throws on a database error, so a failed read is never cached', async () => {
    const failing = {
      from: () => {
        const q: Record<string, unknown> = {
          select: () => q,
          eq: () => q,
          order: () => q,
          or: () => q,
          limit: () => q,
          then: (resolve: (r: unknown) => unknown) => resolve({ data: null, error: { message: 'boom' } }),
        };
        return q;
      },
    } as never;
    await expect(loadPublicSongs(failing)).rejects.toThrow('boom');
  });
});

describe('loadPublicSongCounts', () => {
  it('counts public songs, public songs with chords and public songs with melody', async () => {
    const { client, eqs } = fakeClient();
    const counts = await loadPublicSongCounts(client);
    expect(counts).toEqual({ total: 2, chords: 1, melody: 1 });
    // Every one of the three counts is limited to public songs.
    expect(eqs.filter(([col, val]) => col === 'is_public' && val === true)).toHaveLength(3);
  });
});

describe('loadPublicSongCounts errors', () => {
  it('throws on a database error, so a failed count is never cached', async () => {
    const failing = {
      from: () => {
        const q: Record<string, unknown> = {
          select: () => q,
          eq: () => q,
          then: (resolve: (r: unknown) => unknown) => resolve({ count: null, error: { message: 'boom' } }),
        };
        return q;
      },
    } as never;
    await expect(loadPublicSongCounts(failing)).rejects.toThrow('boom');
  });
});

describe('the guest cache', () => {
  it('registers the list and the counts with the shared tag and a short TTL', () => {
    expect(GUEST_SONGS_TAG).toBe('songs');
    expect(GUEST_SONGS_REVALIDATE_SECONDS).toBeGreaterThan(0);
    expect(GUEST_SONGS_REVALIDATE_SECONDS).toBeLessThanOrEqual(600);
    expect(h.cacheCalls).toHaveLength(2);
    for (const call of h.cacheCalls) {
      expect(call.options.tags).toEqual([GUEST_SONGS_TAG]);
      expect(call.options.revalidate).toBe(GUEST_SONGS_REVALIDATE_SECONDS);
    }
  });

  it('keys the entries as guest-only: nothing user specific in the key parts', () => {
    const keys = h.cacheCalls.map((c) => c.keyParts.join('/'));
    expect(new Set(keys).size).toBe(2);
    for (const key of keys) {
      expect(key).toContain('guest');
      expect(key).not.toMatch(/user|session|cookie|token/i);
    }
  });

  it('reads with a cookieless anonymous client that keeps no session', async () => {
    const { client } = fakeClient();
    h.createSupabaseClient.mockReturnValue(client);
    const songs = await getGuestSongs();
    expect(songs.map((s) => s.id)).toEqual(['a', 'c']);
    expect(h.cookies).not.toHaveBeenCalled();
    const [, , options] = h.createSupabaseClient.mock.calls[0];
    expect(options.auth).toMatchObject({ persistSession: false, autoRefreshToken: false });
  });

  it('returns the counts the same way', async () => {
    const { client } = fakeClient();
    h.createSupabaseClient.mockReturnValue(client);
    expect(await getPublicSongCounts()).toEqual({ total: 2, chords: 1, melody: 1 });
    expect(h.cookies).not.toHaveBeenCalled();
  });
});

describe('GUEST_SONGS_CACHE=off', () => {
  // The browser tests write fixture songs straight into the database, which no invalidation sees (#962).
  it('reads the list from the database on every call, without the cache', async () => {
    vi.stubEnv('GUEST_SONGS_CACHE', 'off');
    const { client } = fakeClient();
    h.createSupabaseClient.mockReturnValue(client);
    expect((await getGuestSongs()).map((s) => s.id)).toEqual(['a', 'c']);
    expect(h.cachedReads.count).toBe(0);
  });

  it('reads the counts from the database on every call, without the cache', async () => {
    vi.stubEnv('GUEST_SONGS_CACHE', 'off');
    const { client } = fakeClient();
    h.createSupabaseClient.mockReturnValue(client);
    expect(await getPublicSongCounts()).toEqual({ total: 2, chords: 1, melody: 1 });
    expect(h.cachedReads.count).toBe(0);
  });

  it('uses the cache when the variable is not set', async () => {
    const { client } = fakeClient();
    h.createSupabaseClient.mockReturnValue(client);
    await getGuestSongs();
    await getPublicSongCounts();
    expect(h.cachedReads.count).toBe(2);
  });
});

describe('invalidateGuestSongs', () => {
  it('expires the tag at once, so the next guest read hits the database again', () => {
    invalidateGuestSongs();
    expect(h.revalidateTag).toHaveBeenCalledWith(GUEST_SONGS_TAG, { expire: 0 });
  });
});
