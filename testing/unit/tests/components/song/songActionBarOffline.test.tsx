// @vitest-environment jsdom
// Story 4.3.7 (#363): the heart in the phone action bar is greyed out offline; Practice stays usable.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';
import { SongActionBar } from '@/components/song/SongActionBar';

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ locale: 'en', t: (k: string) => (DICTIONARIES.en as Record<string, string>)[k] ?? k }),
}));

const handlers = { onPractice: vi.fn(), onToggleFavorite: vi.fn(), onGuestPlaylist: vi.fn() };
const mount = (forced: ConnectionState) =>
  render(<OfflineModeProvider forced={forced}><SongActionBar isFavorite={false} {...handlers} /></OfflineModeProvider>);

afterEach(() => {
  cleanup();
  Object.values(handlers).forEach((fn) => fn.mockClear());
});

describe('SongActionBar offline', () => {
  it('has a working heart online', () => {
    mount('online');
    fireEvent.click(screen.getByTestId('song-action-favorite'));
    expect(handlers.onToggleFavorite).toHaveBeenCalledTimes(1);
  });

  it('greys out the heart with the hint and keeps Practice usable when offline', () => {
    mount('offline');
    const heart = screen.getByTestId('song-action-favorite');
    expect((heart as HTMLButtonElement).disabled).toBe(true);
    expect(heart.getAttribute('title')).toBe('Not available offline');
    fireEvent.click(heart);
    expect(handlers.onToggleFavorite).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId('song-action-practice'));
    expect(handlers.onPractice).toHaveBeenCalledTimes(1);
  });
});
