// Story 6.2.6 (#509): the favourite is the song's FIRST version in the song page's order (original, variants,
// translations; lib/songs/versionOrder.ts), not simply the oldest row: a translation can be older than the original.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const SONG = '22222222-2222-4222-8222-222222222222';
const USER = '33333333-3333-4333-8333-333333333333';
const ORIGINAL = '44444444-4444-4444-8444-444444444444';
const TRANSLATION = '66666666-6666-4666-8666-666666666666';

const calls = vi.hoisted(() => ({
  versions: [] as Array<Record<string, unknown>>,
  versionSelects: [] as string[],
  held: [] as Array<{ id: string }>,
  inFilters: [] as unknown[][],
  deleted: [] as unknown[],
  inserted: [] as unknown[],
}));

function builder(table: string) {
  const chain: Record<string, unknown> = {};
  for (const m of ['limit', 'order']) chain[m] = () => chain;
  chain.select = (columns: string) => {
    if (table === 'song_versions') calls.versionSelects.push(columns);
    return chain;
  };
  chain.eq = () => chain;
  chain.in = (column: string, values: unknown[]) => {
    if (table === 'playlist_items' && column === 'song_version_id') calls.inFilters.push(values);
    if (table === 'playlist_items' && column === 'id') calls.deleted.push(...values);
    return chain;
  };
  chain.delete = () => chain;
  chain.insert = (row: unknown) => {
    if (table === 'playlist_items') calls.inserted.push(row);
    return Object.assign(Promise.resolve({ error: null }), chain);
  };
  chain.single = () => Promise.resolve({ data: { id: 'list' }, error: null });
  chain.maybeSingle = () => Promise.resolve({ data: null });
  chain.then = (resolve: (v: unknown) => unknown) =>
    resolve({ data: table === 'song_versions' ? calls.versions : calls.held });
  return chain;
}

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: USER } } }) },
    from: (table: string) => builder(table),
  }),
}));
vi.mock('@/lib/playlists/favorites', () => ({
  FAVORITES_TITLE: 'My Favorites',
  fetchFavoritesPlaylistId: async () => 'favorites-list',
}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

describe('toggleFavorite', () => {
  beforeEach(() => {
    calls.versionSelects = [];
    calls.inserted = [];
    calls.held = [];
    calls.inFilters = [];
    calls.deleted = [];
  });

  it('favourites the original when a translation of the song is older', async () => {
    calls.versions = [
      { id: TRANSLATION, created_at: '2026-01-01T00:00:00Z', version_kind: 'translation' },
      { id: ORIGINAL, created_at: '2026-01-03T00:00:00Z', version_kind: 'original' },
    ];
    const { toggleFavorite } = await import('@/app/actions/toggleFavorite');
    const res = await toggleFavorite(SONG);
    expect(res).toEqual({ success: true, isFavorite: true });
    expect(calls.versionSelects[0]).toMatch(/created_at/);
    expect(calls.versionSelects[0]).toMatch(/version_kind/);
    expect(calls.inserted).toEqual([{ playlist_id: 'favorites-list', song_version_id: ORIGINAL, order_index: 0 }]);
  });

  // #713: one rule with the playlists and set_favorite: the song is a favourite in whichever version it was added.
  it('takes a favourite away that was added in another version, instead of adding the song twice', async () => {
    calls.versions = [
      { id: TRANSLATION, created_at: '2026-01-01T00:00:00Z', version_kind: 'translation' },
      { id: ORIGINAL, created_at: '2026-01-03T00:00:00Z', version_kind: 'original' },
    ];
    calls.held = [{ id: 'item-of-the-translation' }];
    const { toggleFavorite } = await import('@/app/actions/toggleFavorite');
    expect(await toggleFavorite(SONG)).toEqual({ success: true, isFavorite: false });
    expect([...(calls.inFilters[0] as string[])].sort()).toEqual([ORIGINAL, TRANSLATION].sort());
    expect(calls.deleted).toEqual(['item-of-the-translation']);
    expect(calls.inserted).toEqual([]);
  });

  it('reports a song without versions', async () => {
    calls.versions = [];
    const { toggleFavorite } = await import('@/app/actions/toggleFavorite');
    expect(await toggleFavorite(SONG)).toEqual({ error: 'Song version not found' });
  });
});
