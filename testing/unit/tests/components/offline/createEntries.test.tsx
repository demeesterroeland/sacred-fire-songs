// @vitest-environment jsdom
// Story 4.3.7 (#363): the create entries in the sidebar and behind the "+" in the library are greyed out offline.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const dict = DICTIONARIES.en as Record<string, string>;
const nav = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string) => dict[k] ?? k,
    setLocaleAndPersist: vi.fn(),
    supportedLocales: ['en'],
    localeLabels: { en: 'English' },
  }),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: nav.push, refresh: vi.fn() }),
  usePathname: () => '/library/playlists',
}));
vi.mock('@/hooks/useActivePath', () => ({ useActivePath: () => ({ isActive: () => false }) }));
vi.mock('@/context/SidebarContext', () => ({ useSidebar: () => ({ isOpen: false, setIsOpen: vi.fn() }) }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1', role: 'member' } }) }));
vi.mock('@/hooks/useOpenSuggestionCount', () => ({ useOpenSuggestionCount: () => ({ data: 0 }) }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));

import Sidebar from '@/components/common/Sidebar';
import CreateSheet from '@/components/common/CreateSheet';

const inProvider = (forced: ConnectionState, ui: React.ReactNode) => <OfflineModeProvider forced={forced}>{ui}</OfflineModeProvider>;

beforeEach(() => nav.push.mockClear());
afterEach(cleanup);

describe('sidebar create entries', () => {
  it('are links while online', () => {
    render(inProvider('online', <Sidebar />));
    expect(screen.getByRole('link', { name: dict['nav.addSong'] }).getAttribute('href')).toBe('/songs/add');
    expect(screen.getByRole('link', { name: dict['nav.newPlaylist'] }).getAttribute('href')).toBe('/library/playlists/add');
  });

  it('are greyed out with the hint, and still there, while offline', () => {
    render(inProvider('offline', <Sidebar />));
    for (const key of ['nav.addSong', 'nav.newPlaylist']) {
      const entry = screen.getByText(dict[key]).closest('[aria-disabled]');
      expect(entry?.getAttribute('aria-disabled')).toBe('true');
      expect(entry?.getAttribute('title')).toBe('Not available offline');
      expect(entry?.getAttribute('href')).toBeNull();
    }
    expect(screen.getByRole('link', { name: dict['nav.addSong'] }).hasAttribute('href')).toBe(false);
    // Reading entries stay links.
    expect(screen.getByRole('link', { name: dict['nav.songs'] }).getAttribute('href')).toBe('/songs');
  });
});

describe('create sheet behind "+"', () => {
  it('goes to the create page while online', () => {
    const onClose = vi.fn();
    render(inProvider('online', <CreateSheet isOpen onClose={onClose} />));
    fireEvent.click(screen.getByRole('button', { name: dict['header.newPlaylist'] }));
    expect(nav.push).toHaveBeenCalledWith('/library/playlists/add');
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('has greyed-out entries that do nothing when %s', (forced) => {
    render(inProvider(forced, <CreateSheet isOpen onClose={vi.fn()} />));
    for (const key of ['header.addSong', 'header.newPlaylist']) {
      const entry = screen.getByRole('button', { name: dict[key] });
      expect((entry as HTMLButtonElement).disabled).toBe(true);
      expect(entry.getAttribute('title')).toBe('Not available offline');
      fireEvent.click(entry);
    }
    expect(nav.push).not.toHaveBeenCalled();
  });
});
