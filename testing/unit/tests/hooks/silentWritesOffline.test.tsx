// @vitest-environment jsdom
// Story 4.3.7 (#363): the writes nobody asked for (a song view, "last seen") are skipped offline, and made once the
// connection is back (L2/L3).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, renderHook } from '@testing-library/react';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const writes = vi.hoisted(() => ({ recordSongView: vi.fn(), updateLastSeen: vi.fn() }));
vi.mock('@/app/actions/recordSongView', () => ({ recordSongView: writes.recordSongView }));
vi.mock('@/app/actions/updateLastSeen', () => ({ updateLastSeen: writes.updateLastSeen }));

import { useRecordSongView } from '@/hooks/useRecordSongView';
import UpdateLastSeen from '@/components/home/UpdateLastSeen';

const nextState = { current: 'offline' as ConnectionState };
const OFFLINE_STATES: ConnectionState[] = ['offline', 'server-unreachable'];
const wrap = (forced: ConnectionState) =>
  function Wrapper({ children }: { children: React.ReactNode }) {
    return <OfflineModeProvider forced={forced}>{children}</OfflineModeProvider>;
  };

afterEach(() => {
  cleanup();
  writes.recordSongView.mockClear();
  writes.updateLastSeen.mockClear();
});

describe('recording a song view', () => {
  it('records the view of a signed-in member online', () => {
    renderHook(() => useRecordSongView('song-1', true), { wrapper: wrap('online') });
    expect(writes.recordSongView).toHaveBeenCalledWith('song-1');
  });

  it('records nothing for a guest', () => {
    renderHook(() => useRecordSongView('song-1', false), { wrapper: wrap('online') });
    expect(writes.recordSongView).not.toHaveBeenCalled();
  });

  it.each(OFFLINE_STATES)('records nothing when %s', (forced) => {
    renderHook(() => useRecordSongView('song-1', true), { wrapper: wrap(forced) });
    expect(writes.recordSongView).not.toHaveBeenCalled();
  });

  it('records the view once the connection is back', () => {
    nextState.current = 'offline';
    const view = renderHook(() => useRecordSongView('song-1', true), {
      wrapper: ({ children }: { children: React.ReactNode }) => <OfflineModeProvider forced={nextState.current}>{children}</OfflineModeProvider>,
    });
    expect(writes.recordSongView).not.toHaveBeenCalled();
    nextState.current = 'online';
    view.rerender();
    expect(writes.recordSongView).toHaveBeenCalledWith('song-1');
  });
});

describe('updating last seen', () => {
  it('updates it online', () => {
    render(<OfflineModeProvider forced="online"><UpdateLastSeen /></OfflineModeProvider>);
    expect(writes.updateLastSeen).toHaveBeenCalledTimes(1);
  });

  it.each(OFFLINE_STATES)('does nothing when %s', (forced) => {
    render(<OfflineModeProvider forced={forced}><UpdateLastSeen /></OfflineModeProvider>);
    expect(writes.updateLastSeen).not.toHaveBeenCalled();
  });

  it('updates it once the connection is back', () => {
    const view = render(<OfflineModeProvider forced="offline"><UpdateLastSeen /></OfflineModeProvider>);
    view.rerender(<OfflineModeProvider forced="online"><UpdateLastSeen /></OfflineModeProvider>);
    expect(writes.updateLastSeen).toHaveBeenCalledTimes(1);
  });
});
