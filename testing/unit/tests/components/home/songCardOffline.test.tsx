// @vitest-environment jsdom
// Story 4.3.7 (#363): the heart on a song row is greyed out, not hidden, while offline.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const handleToggle = vi.hoisted(() => vi.fn());
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ locale: 'en', t: (k: string) => (DICTIONARIES.en as Record<string, string>)[k] ?? k }),
}));
vi.mock('@/hooks/useToggleFavorite', () => ({
  useToggleFavorite: () => ({ isFav: false, handleToggle, signInGate: { open: false, onOpenChange: vi.fn() } }),
}));
vi.mock('@/components/playlists/PlaylistPicker', () => ({ PlaylistPicker: () => null }));

import SongCard from '@/components/home/SongCard';

const mount = (forced: ConnectionState) =>
  render(<OfflineModeProvider forced={forced}><SongCard id="s1" title="Madre Tierra" author="" userId="u1" /></OfflineModeProvider>);

afterEach(() => {
  cleanup();
  handleToggle.mockClear();
});

describe('SongCard heart', () => {
  it('works while online', () => {
    mount('online');
    const heart = screen.getByRole('button', { name: DICTIONARIES.en['songCard.addFavorite'] });
    expect((heart as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(heart);
    expect(handleToggle).toHaveBeenCalledTimes(1);
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('is greyed out with the hint and does nothing when %s', (forced) => {
    mount(forced);
    const heart = screen.getByRole('button', { name: DICTIONARIES.en['songCard.addFavorite'] });
    expect((heart as HTMLButtonElement).disabled).toBe(true);
    expect(heart.getAttribute('title')).toBe('Not available offline');
    fireEvent.click(heart);
    expect(handleToggle).not.toHaveBeenCalled();
  });
});
