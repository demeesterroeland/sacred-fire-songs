// @vitest-environment jsdom
// Story 4.3.7 (#363): reading a notification offline does not write "read" to the server; the bell keeps working (L3).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const dict = DICTIONARIES.en as Record<string, string>;
const push = vi.fn();
const queries = vi.hoisted(() => ({ markNotificationsRead: vi.fn(async () => undefined), markSongNotificationsRead: vi.fn(async () => undefined) }));

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => (dict[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => String(p?.[n] ?? '')),
  }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));
const notes = [{
  id: 'n1', type: 'recording_shared', read_at: null, created_at: new Date().toISOString(), recording_id: 'r1', composition_id: 'c1',
  metadata: { actor_name: 'Bart', recording_name: 'Take', song_title: 'Agua' },
}];
vi.mock('@/hooks/useNotificationsQuery', () => ({ useNotificationsQuery: () => ({ data: notes }) }));
vi.mock('@/lib/notifications/queries', async (orig) => ({ ...(await orig<object>()), ...queries }));

import { NotificationBell } from '@/components/common/navigation/NotificationBell';
import { useMarkSongNotificationsRead } from '@/hooks/useMarkSongNotificationsRead';

const OFFLINE_STATES: ConnectionState[] = ['offline', 'server-unreachable'];
const wrap = (forced: ConnectionState) =>
  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={new QueryClient()}>
        <OfflineModeProvider forced={forced}>{children}</OfflineModeProvider>
      </QueryClientProvider>
    );
  };

afterEach(() => {
  cleanup();
  queries.markNotificationsRead.mockClear();
  queries.markSongNotificationsRead.mockClear();
  push.mockClear();
});

describe('notification bell', () => {
  const open = (forced: ConnectionState) => {
    const Wrapper = wrap(forced);
    render(<Wrapper><NotificationBell userId="u1" /></Wrapper>);
    fireEvent.keyDown(screen.getByRole('button', { name: /Notifications/ }), { key: 'Enter' });
  };

  it('marks all read online', () => {
    open('online');
    fireEvent.click(screen.getByRole('button', { name: dict['notifications.markAllRead'] }));
    expect(queries.markNotificationsRead).toHaveBeenCalledWith(['n1']);
  });

  it.each(OFFLINE_STATES)('writes nothing when you mark all read while %s', (forced) => {
    open(forced);
    const all = screen.getByRole('button', { name: dict['notifications.markAllRead'] }) as HTMLButtonElement;
    expect(all.disabled).toBe(true);
    expect(all.getAttribute('title')).toBe('Not available offline');
    fireEvent.click(all);
    expect(queries.markNotificationsRead).not.toHaveBeenCalled();
  });
});

describe('marking a song\'s notifications read when the practice drawer opens', () => {
  it('marks them online', () => {
    renderHook(() => useMarkSongNotificationsRead({ userId: 'u1', compositionId: 'c1', isOpen: true }), { wrapper: wrap('online') });
    expect(queries.markSongNotificationsRead).toHaveBeenCalledWith('c1');
  });

  it.each(OFFLINE_STATES)('is skipped when %s', (forced) => {
    renderHook(() => useMarkSongNotificationsRead({ userId: 'u1', compositionId: 'c1', isOpen: true }), { wrapper: wrap(forced) });
    expect(queries.markSongNotificationsRead).not.toHaveBeenCalled();
  });
});
