// @vitest-environment jsdom
// Story 4.3.7 (#363): deleting a song does nothing while offline.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const deleted = vi.hoisted(() => vi.fn());
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ from: () => ({ delete: () => ({ eq: async (...a: unknown[]) => { deleted(...a); return { error: null }; } }) }) }),
}));
vi.mock('@/lib/songs/notifyCatalogChanged', () => ({ notifySongCatalogChanged: vi.fn(async () => {}) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ locale: 'en', t: (key: string) => key }) }));

import { useDeleteSong } from '@/hooks/useDeleteSong';

const wrapperFor = (forced: ConnectionState) =>
  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={new QueryClient()}>
        <OfflineModeProvider forced={forced}>{children}</OfflineModeProvider>
      </QueryClientProvider>
    );
  };

afterEach(() => {
  cleanup();
  deleted.mockClear();
});

describe('useDeleteSong', () => {
  it('deletes online', async () => {
    const { result } = renderHook(() => useDeleteSong(), { wrapper: wrapperFor('online') });
    let ok = false;
    await act(async () => { ok = await result.current.deleteSong('s1'); });
    expect(ok).toBe(true);
    expect(deleted).toHaveBeenCalledWith('id', 's1');
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('does nothing when %s and says it did not delete', async (forced) => {
    const { result } = renderHook(() => useDeleteSong(), { wrapper: wrapperFor(forced) });
    let ok = true;
    await act(async () => { ok = await result.current.deleteSong('s1'); });
    expect(ok).toBe(false);
    expect(deleted).not.toHaveBeenCalled();
    expect(result.current.isDeleting).toBe(false);
  });
});
