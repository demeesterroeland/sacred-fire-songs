// @vitest-environment jsdom
// Story 4.3.7 (#363): renaming and exporting a playlist do nothing while offline (the hooks behind every entry).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const actions = vi.hoisted(() => ({
  renamePlaylist: vi.fn(async () => ({})),
  getPlaylistSongsForExport: vi.fn(async () => ({ songs: [] })),
}));
vi.mock('@/app/actions/playlistActions', () => actions);
vi.mock('sonner', () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn(), info: vi.fn(), loading: vi.fn() }) }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ locale: 'en', t: (key: string) => key }) }));

import { usePlaylistRename } from '@/hooks/usePlaylistRename';
import { usePlaylistPdfExport } from '@/hooks/usePlaylistPdfExport';

const wrapperFor = (forced: ConnectionState) =>
  function Wrapper({ children }: { children: React.ReactNode }) {
    return <OfflineModeProvider forced={forced}>{children}</OfflineModeProvider>;
  };

afterEach(() => {
  cleanup();
  Object.values(actions).forEach((fn) => fn.mockClear());
});

describe('usePlaylistRename', () => {
  it('starts renaming online', () => {
    const { result } = renderHook(() => usePlaylistRename('p1', 'Fire'), { wrapper: wrapperFor('online') });
    act(() => result.current.handleRenameStart());
    expect(result.current.isRenaming).toBe(true);
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('does not start renaming when %s, and saves nothing', (forced) => {
    const { result } = renderHook(() => usePlaylistRename('p1', 'Fire'), { wrapper: wrapperFor(forced) });
    act(() => result.current.handleRenameStart());
    expect(result.current.isRenaming).toBe(false);
    act(() => {
      result.current.setDraftTitle('Water');
      result.current.handleRenameSave();
    });
    expect(actions.renamePlaylist).not.toHaveBeenCalled();
    expect(result.current.optimisticTitle).toBe('Fire');
  });
});

describe('usePlaylistPdfExport', () => {
  it.each<ConnectionState>(['offline', 'server-unreachable'])('asks the server for nothing when %s', async (forced) => {
    const { result } = renderHook(() => usePlaylistPdfExport({ playlistId: 'p1', title: 'Fire', songCount: 3 }), { wrapper: wrapperFor(forced) });
    await act(async () => { await result.current.exportPdf(); });
    expect(actions.getPlaylistSongsForExport).not.toHaveBeenCalled();
    expect(result.current.isExportingPdf).toBe(false);
  });

  it('asks the server online', async () => {
    const { result } = renderHook(() => usePlaylistPdfExport({ playlistId: 'p1', title: 'Fire', songCount: 3 }), { wrapper: wrapperFor('online') });
    await act(async () => { await result.current.exportPdf(); });
    expect(actions.getPlaylistSongsForExport).toHaveBeenCalledWith('p1');
  });
});
