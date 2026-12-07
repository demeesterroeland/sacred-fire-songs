// @vitest-environment jsdom
// Story 4.6.10 (#848): the bell tells the singer who added them, and opens the singer's own profile page.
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

const note = (id: string, metadata: Record<string, string | number>) => ({
  id,
  type: 'added_as_singer',
  read_at: null,
  created_at: new Date().toISOString(),
  recording_id: null,
  composition_id: null,
  metadata,
});
const notes = [
  note('n1', { actor_name: 'Bart', recording_count: 1, song_title: 'Agua' }),
  note('n2', { actor_name: 'Bea', recording_count: 1 }),
  note('n3', { actor_name: 'Carl', recording_count: 2 }),
  note('n4', { actor_name: 'Dina', recording_count: 3, song_title: 'Fuego' }),
  note('n5', { recording_count: 1 }),
];
vi.mock('@/hooks/useNotificationsQuery', () => ({ useNotificationsQuery: () => ({ data: notes }) }));
vi.mock('@/lib/notifications/queries', async (orig) => ({ ...(await orig<object>()), markNotificationsRead: vi.fn() }));

import { NotificationBell } from '@/components/common/navigation/NotificationBell';

afterEach(cleanup);

function openBell() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <NotificationBell userId="ana-1" />
    </QueryClientProvider>,
  );
  fireEvent.keyDown(screen.getByRole('button', { name: /Notifications/ }), { key: 'Enter' });
}

describe('notification bell: you were added as singer', () => {
  it.each([
    'Bart added you as singer on a recording of "Agua".',
    'Bea added you as singer on a recording.',
    'Carl added you as singer on 2 recordings.',
    'Dina added you as singer on 3 recordings of "Fuego".',
    'Unnamed member added you as singer on a recording.',
  ])('reads: %s', (text) => {
    openBell();
    expect(screen.getByText(text).textContent).toBe(text);
  });

  it("opens the singer's own profile page", () => {
    openBell();
    fireEvent.click(screen.getByText('Carl added you as singer on 2 recordings.'));
    expect(push).toHaveBeenCalledWith('/users/ana-1');
  });
});

describe('added-as-singer copy', () => {
  const keys = {
    'notifications.addedAsSinger': ['{actor}'],
    'notifications.addedAsSingerSong': ['{actor}', '{song}'],
    'notifications.addedAsSingerMany': ['{actor}', '{count}'],
    'notifications.addedAsSingerManySong': ['{actor}', '{count}', '{song}'],
  };
  it.each(SUPPORTED_LOCALES)('%s has the four texts with their placeholders', (locale) => {
    const messages = DICTIONARIES[locale] as Record<string, string>;
    for (const [key, placeholders] of Object.entries(keys)) {
      for (const placeholder of placeholders) expect(messages[key]).toContain(placeholder);
    }
  });
});
