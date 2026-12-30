// @vitest-environment jsdom
// Bug #785: the proxy clears a suspended user's auth cookies, but App Router never re-renders the
// root layout on a soft navigation, so the header kept the avatar, Create and the bell.
// The tests use the real triggers: cookies removed, then a pathname change. No prop is changed.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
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
import { SONG_DRAFT_KEY, writeSongDraft } from '@/lib/songs/songDraft';

const MEMBER: AuthUser = { id: 'u1', email: 'member@sfs.example', role: 'member', full_name: 'Member User' };

const setSessionCookie = () => {
  document.cookie = 'sb-auth-token.0=base64-abc; path=/';
};
/** What the proxy's Set-Cookie headers do for a suspended user. */
const clearSessionCookie = () => {
  document.cookie = 'sb-auth-token.0=; max-age=0; path=/';
};

let queryClient: QueryClient;

/** The root layout's header: its `initialUser` prop never changes on a soft navigation. */
function mountHeader() {
  const ui = () => (
    <QueryClientProvider client={queryClient}>
      <Header initialUser={MEMBER} />
    </QueryClientProvider>
  );
  const view = render(ui());
  return {
    navigate: async (to: string) => {
      nav.pathname = to;
      await act(async () => view.rerender(ui()));
    },
  };
}

const avatar = () => screen.queryByRole('button', { name: dict['userMenu.trigger'] });
const bell = () => screen.queryByRole('button', { name: new RegExp(dict['notifications.title']) });
const create = () => screen.queryByRole('button', { name: dict['nav.create'] });
const signInLink = () => screen.queryByRole('link', { name: dict['auth.login.submit'] });

function expectSignedIn() {
  expect(avatar()).not.toBeNull();
  expect(bell()).not.toBeNull();
  expect(create()).not.toBeNull();
  expect(signInLink()).toBeNull();
}

function expectGuest() {
  expect(signInLink()).not.toBeNull();
  expect(avatar()).toBeNull();
  expect(bell()).toBeNull();
  expect(create()).toBeNull();
}

beforeEach(() => {
  nav.pathname = '/songs';
  nav.refresh.mockClear();
  queryClient = new QueryClient();
  auth.listeners.clear();
  auth.signOut.mockReset();
  auth.signOut.mockImplementation(async () => {
    for (const cb of auth.listeners) cb('SIGNED_OUT');
    return { error: null };
  });
  auth.clearPdfCache.mockClear();
  setSessionCookie();
});

afterEach(() => {
  cleanup();
  clearSessionCookie();
  localStorage.clear();
  queryClient.clear();
});

describe('header when the server cleared the session (#785)', () => {
  it('turns into the guest header on the next soft navigation and signs out locally', async () => {
    queryClient.setQueryData(['private-data'], { secret: true });
    writeSongDraft({ title: 'Unsaved' }, MEMBER.id);
    const header = mountHeader();
    await act(async () => {});
    expectSignedIn();

    clearSessionCookie();
    await header.navigate('/account/settings');

    expectGuest();
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(queryClient.getQueryData(['private-data'])).toBeUndefined();
    expect(localStorage.getItem(SONG_DRAFT_KEY)).toBeNull();
    // Once by the guard and once by every useAuth caller on SIGNED_OUT: clearing again is harmless.
    expect(auth.clearPdfCache).toHaveBeenCalledTimes(1 + auth.listeners.size);
    expect(nav.refresh).toHaveBeenCalledTimes(1);
  });

  it('keeps the signed-in header on a navigation while the session cookie is there', async () => {
    const header = mountHeader();
    await act(async () => {});

    await header.navigate('/account/settings');

    expectSignedIn();
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(nav.refresh).not.toHaveBeenCalled();
  });

  it('shows the guest header on the sign-in page the proxy redirects a suspended user to', async () => {
    const header = mountHeader();
    await act(async () => {});

    // The proxy answers the navigation with a redirect to /auth/login?message=account_suspended.
    clearSessionCookie();
    await header.navigate('/auth/login');

    expectGuest();
  });

  it.each([
    ['window focus', () => window.dispatchEvent(new Event('focus'))],
    ['the tab becoming visible', () => document.dispatchEvent(new Event('visibilitychange'))],
  ])('turns into the guest header on %s after the session cookie is cleared', async (_name, trigger) => {
    mountHeader();
    await act(async () => {});
    expectSignedIn();

    // e.g. a request from another tab got the account_suspended answer; cookies are shared.
    clearSessionCookie();
    await act(async () => {
      trigger();
    });

    expectGuest();
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(nav.refresh).toHaveBeenCalledTimes(1);
  });

  it('signs out once when focus and visibility change arrive together', async () => {
    mountHeader();
    await act(async () => {});

    clearSessionCookie();
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
      window.dispatchEvent(new Event('focus'));
    });

    expect(auth.signOut).toHaveBeenCalledTimes(1);
    expect(auth.clearPdfCache).toHaveBeenCalledTimes(1 + auth.listeners.size);
    expect(nav.refresh).toHaveBeenCalledTimes(1);
  });
});
