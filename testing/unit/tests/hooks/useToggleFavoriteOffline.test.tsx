// @vitest-environment jsdom
// Story 4.3.7 (#363): offline the heart does nothing, instead of flipping and failing.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const toggleFavorite = vi.hoisted(() => vi.fn(async () => ({ isFavorite: true })));
vi.mock('@/app/actions/toggleFavorite', () => ({ toggleFavorite }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ locale: 'en', t: (key: string) => key }) }));

import { useToggleFavorite } from '@/hooks/useToggleFavorite';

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
  toggleFavorite.mockClear();
});

describe('useToggleFavorite offline', () => {
  it('toggles online', async () => {
    const { result } = renderHook(() => useToggleFavorite('s1', false), { wrapper: wrapperFor('online') });
    await act(async () => { await result.current.handleToggle(); });
    expect(toggleFavorite).toHaveBeenCalledWith('s1');
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('does nothing when %s: no server call, the heart stays as it was', async (forced) => {
    const { result } = renderHook(() => useToggleFavorite('s1', false), { wrapper: wrapperFor(forced) });
    await act(async () => { await result.current.handleToggle(); });
    expect(toggleFavorite).not.toHaveBeenCalled();
    expect(result.current.isFav).toBe(false);
  });
});
