// @vitest-environment jsdom
// #962: a guest's chords and melody counts come from the cached route, not from two count queries per person.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

const from = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ from }) }));

import { useGlobalFilterCounts } from '@/hooks/useGlobalFilterCounts';

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
);

afterEach(() => vi.unstubAllGlobals());

describe('useGlobalFilterCounts for a guest', () => {
  it('reads the counts from the cached route and sends no count query to the database', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ total: 10, chords: 4, melody: 2 }) });
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useGlobalFilterCounts(undefined), { wrapper });
    await waitFor(() => expect(result.current.chordsCount).toBe(4));
    expect(result.current.melodyCount).toBe(2);
    expect(result.current.mineCount).toBeUndefined();
    expect(result.current.favoritesCount).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith('/api/songs/public/counts');
    expect(from).not.toHaveBeenCalled();
  });

  it('shows no counts, and no database fallback, when the route answers an error', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useGlobalFilterCounts(undefined), { wrapper });
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(result.current.chordsCount).toBeUndefined();
    expect(from).not.toHaveBeenCalled();
  });
});
