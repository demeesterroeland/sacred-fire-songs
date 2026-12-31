// @vitest-environment jsdom
// Story 4.3.7 (#363): the header shows the offline badge and greys out its create menu while offline.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';
import { DICTIONARIES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;

const nav = vi.hoisted(() => ({ pathname: '/songs', push: vi.fn(), refresh: vi.fn() }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: nav.push, refresh: nav.refresh }),
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => <a href={href} {...rest}>{children}</a>,
}));
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ locale: 'en', t: (k: string) => dict[k] ?? k }) }));
vi.mock('@/context/SidebarContext', () => ({
  useSidebar: () => ({
    setIsOpen: vi.fn(),
    searchFiltersOpen: false,
    setSearchFiltersOpen: vi.fn(),
    hasActiveSearchFilters: false,
    isSearching: false,
    setIsSearching: vi.fn(),
  }),
}));
vi.mock('@/context/UserPreferencesContext', () => ({
  useUserPreferences: () => ({ preferences: { theme: 'dark' }, setPreference: vi.fn() }),
}));
vi.mock('@/hooks/useNotificationsQuery', () => ({ useNotificationsQuery: () => ({ data: [] }) }));
vi.mock('@/lib/env', () => ({ getSiteTitle: () => 'Sacred Fire Songs' }));
vi.mock('@/lib/taxonomyUtils', () => ({ fetchCategoryTree: vi.fn(async () => []) }));

// Like @supabase/ssr in the browser: the session lives in document.cookie, and a local sign-out
// notifies every subscriber with SIGNED_OUT, also when the cookie is already gone.
const auth = vi.hoisted(() => ({
  listeners: new Set<(event: string) => void>(),
  signOut: vi.fn(),
  clearPdfCache: vi.fn(async () => {}),
}));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getSession: async () => ({
        data: { session: document.cookie.includes('sb-auth-token') ? { user: { id: 'u1' } } : null },
      }),
      signOut: (opts?: { scope?: string }) => auth.signOut(opts),
      onAuthStateChange: (cb: (event: string) => void) => {
        auth.listeners.add(cb);
        return { data: { subscription: { unsubscribe: () => auth.listeners.delete(cb) } } };
      },
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  }),
}));
vi.mock('@/lib/export/pdfCache', () => ({ clearPdfCache: () => auth.clearPdfCache() }));

import Header from '@/components/common/Header';
import type { AuthUser } from '@/hooks/useAuth';

const MEMBER: AuthUser = { id: 'u1', email: 'member@sfs.example', role: 'member', full_name: 'Member User' };

function mountHeader(forced: ConnectionState) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <OfflineModeProvider forced={forced}>
        <Header initialUser={MEMBER} />
      </OfflineModeProvider>
    </QueryClientProvider>,
  );
}

const openCreateMenu = () => fireEvent.click(screen.getByRole('button', { name: dict['nav.create'] }));

beforeEach(() => {
  nav.push.mockClear();
  document.cookie = 'sb-auth-token.0=base64-abc; path=/';
});

afterEach(() => {
  cleanup();
  document.cookie = 'sb-auth-token.0=; max-age=0; path=/';
});

describe('header offline', () => {
  it('has no badge while online, and a working create menu', () => {
    mountHeader('online');
    expect(screen.queryByTestId('offline-badge')).toBeNull();
    openCreateMenu();
    fireEvent.click(screen.getByRole('button', { name: dict['header.newPlaylist'] }));
    expect(nav.push).toHaveBeenCalledWith('/library/playlists/add');
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('shows the offline badge when %s', (forced) => {
    mountHeader(forced);
    expect(screen.getByTestId('offline-badge').textContent).toBe(dict['offlineMode.badge']);
  });

  it('greys out the create menu entries with the hint, and they do nothing', () => {
    mountHeader('offline');
    openCreateMenu();
    for (const key of ['header.addSong', 'header.newPlaylist']) {
      const entry = screen.getByRole('button', { name: dict[key] });
      expect((entry as HTMLButtonElement).disabled).toBe(true);
      expect(entry.getAttribute('title')).toBe('Not available offline');
      fireEvent.click(entry);
    }
    expect(nav.push).not.toHaveBeenCalled();
  });
});
