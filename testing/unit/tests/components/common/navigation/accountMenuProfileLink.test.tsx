// @vitest-environment jsdom
// Story 4.6.10 (#848): the account menu leads to the person's own profile page. The header shows the same
// menu on desktop and on a phone.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DICTIONARIES, SUPPORTED_LOCALES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ locale: 'en', t: (k: string) => dict[k] ?? k }) }));
vi.mock('next/navigation', () => ({
  usePathname: () => '/songs',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 'ana-1', full_name: 'Ana', role: 'member' }, loading: false, logout: vi.fn() }),
}));
vi.mock('@/context/UserPreferencesContext', () => ({
  useUserPreferences: () => ({ preferences: { theme: 'dark' }, setPreference: vi.fn() }),
}));
vi.mock('@/hooks/useNotificationsQuery', () => ({ useNotificationsQuery: () => ({ data: [] }) }));
vi.mock('@/hooks/useOpenSuggestionCount', () => ({ useOpenSuggestionCount: () => ({ data: 0 }) }));
vi.mock('@/components/common/navigation/LanguageSwitcher', () => ({ LanguageSwitcher: () => null }));

import { UserProfile } from '@/components/common/navigation/UserProfile';

afterEach(cleanup);

function openMenu() {
  render(<UserProfile />);
  fireEvent.click(screen.getByRole('button', { name: dict['userMenu.trigger'] }));
}

describe('account menu: my profile', () => {
  it('links to the own profile page, in the style of the other items', () => {
    openMenu();
    const link = screen.getByRole('link', { name: 'My profile' });
    expect(link.getAttribute('href')).toBe('/users/ana-1');
    expect(link.className).toBe(screen.getByRole('link', { name: dict['userMenu.settings'] }).className);
  });

  it('closes the menu when followed', () => {
    openMenu();
    fireEvent.click(screen.getByRole('link', { name: 'My profile' }));
    expect(screen.queryByTestId('user-menu')).toBeNull();
  });

  // One more item: on a short screen the menu scrolls instead of cutting off "Sign Out".
  it('scrolls when it is taller than the screen', () => {
    openMenu();
    const menu = screen.getByTestId('user-menu');
    expect(menu.className).toContain('overflow-y-auto');
    expect(menu.className).toContain('max-h-[calc(100dvh-5rem)]');
  });

  it.each(SUPPORTED_LOCALES)('%s names the item', (locale) => {
    expect((DICTIONARIES[locale] as Record<string, string>)['userMenu.profile']?.length ?? 0).toBeGreaterThan(0);
  });
});
