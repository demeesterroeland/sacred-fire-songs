// @vitest-environment jsdom
// Story 3.6.8 (#675): the bell tells the owner that a credited singer joined and is linked, in the reader's locale.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DICTIONARIES, SUPPORTED_LOCALES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
const push = vi.fn();
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => (dict[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => String(p?.[n] ?? '')),
  }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));

const now = new Date().toISOString();
const notes = [
  {
    id: 'n1',
    type: 'credited_singer_linked',
    read_at: null,
    created_at: now,
    recording_id: 'rec-1',
    composition_id: 'song-1',
    metadata: { singer_name: 'Ana', recording_count: 2 },
  },
  {
    id: 'n2',
    type: 'credited_singer_linked',
    read_at: null,
    created_at: now,
    recording_id: 'rec-2',
    composition_id: 'song-2',
    metadata: { singer_name: 'Nina', recording_count: 1 },
  },
  {
    id: 'n3',
    type: 'credited_singer_linked',
    read_at: null,
    created_at: now,
    recording_id: 'rec-3',
    composition_id: 'song-3',
    metadata: { singer_name: '', recording_count: 1 },
  },
];
vi.mock('@/hooks/useNotificationsQuery', () => ({ useNotificationsQuery: () => ({ data: notes }) }));
vi.mock('@/lib/notifications/queries', async (orig) => ({ ...(await orig<object>()), markNotificationsRead: vi.fn() }));

import { NotificationBell } from '@/components/common/navigation/NotificationBell';

afterEach(cleanup);

describe('notification bell: a credited singer joined', () => {
  it('reads one take and several takes, names an unnamed singer, and opens the take', () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <NotificationBell userId="u1" />
      </QueryClientProvider>,
    );
    fireEvent.keyDown(screen.getByRole('button', { name: /Notifications/ }), { key: 'Enter' });
    expect(screen.getByText('Ana joined and is linked to 2 of your recordings.')).toBeTruthy();
    expect(screen.getByText('Nina joined and is linked to your recording.')).toBeTruthy();
    expect(screen.getByText('Unnamed member joined and is linked to your recording.')).toBeTruthy();
    fireEvent.click(screen.getByText('Ana joined and is linked to 2 of your recordings.'));
    expect(push).toHaveBeenCalledWith('/recordings/rec-1');
  });
});

describe('credited singer notification copy', () => {
  it.each(SUPPORTED_LOCALES)('%s has both texts with their placeholders', (locale) => {
    const messages = DICTIONARIES[locale] as Record<string, string>;
    expect(messages['notifications.creditedSingerLinked']).toContain('{singer}');
    expect(messages['notifications.creditedSingerLinkedMany']).toContain('{singer}');
    expect(messages['notifications.creditedSingerLinkedMany']).toContain('{count}');
  });
});
