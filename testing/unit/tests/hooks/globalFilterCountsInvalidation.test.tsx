// @vitest-environment jsdom
// #966: the filter counts are cached per person (`['global-filter-counts', userId]`). A mutation that marks them
// stale with `SONG_KEYS.globalFilterCounts()` (no id) matches `['global-filter-counts', undefined]` only, so the
// signed-in person's counts stayed. Mutations use the prefix key `allGlobalFilterCounts()`.
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const { toggleFavorite, deleteSong } = vi.hoisted(() => ({
  toggleFavorite: vi.fn(),
  deleteSong: vi.fn(),
}));
vi.mock('@/app/actions/toggleFavorite', () => ({ toggleFavorite }));
vi.mock('sonner', () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ t: (k: string) => k }) }));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ from: () => ({ delete: () => ({ eq: deleteSong }) }) }),
}));

import { useToggleFavorite } from '@/hooks/useToggleFavorite';
import { useDeleteSong } from '@/hooks/useDeleteSong';
import { SONG_KEYS } from '@/lib/songs/queryKeys';

function setup() {
  const queryClient = new QueryClient();
  queryClient.setQueryData(SONG_KEYS.globalFilterCounts('member-a'), { favoritesCount: 1 });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

const isStale = (queryClient: QueryClient) =>
  queryClient.getQueryState(SONG_KEYS.globalFilterCounts('member-a'))?.isInvalidated;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('the filter counts of the signed-in person go stale after a mutation (#966)', () => {
  it('after a favourite is toggled', async () => {
    toggleFavorite.mockResolvedValue({ isFavorite: true });
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useToggleFavorite('song-1', false), { wrapper });

    await act(async () => { await result.current.handleToggle(); });

    expect(isStale(queryClient)).toBe(true);
  });

  it('after a song is deleted', async () => {
    deleteSong.mockResolvedValue({ error: null });
    const { queryClient, wrapper } = setup();
    const { result } = renderHook(() => useDeleteSong(), { wrapper });

    await act(async () => { await result.current.deleteSong('song-1'); });

    expect(isStale(queryClient)).toBe(true);
  });

  it('is never asked for with the key of nobody: every mutation uses the prefix', () => {
    const files = [
      'hooks/useToggleFavorite.ts',
      'hooks/useDeleteSong.ts',
      'components/song/SongForm.tsx',
      'app/songs/[id]/page.tsx',
    ];
    for (const file of files) {
      const source = fs.readFileSync(path.resolve(process.cwd(), file), 'utf8');
      expect(source, file).not.toMatch(/SONG_KEYS\.globalFilterCounts\(\s*\)/);
    }
  });
});
