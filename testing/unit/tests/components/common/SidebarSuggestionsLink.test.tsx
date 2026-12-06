// @vitest-environment jsdom
// Story 6.2.35 (#779): Sidebar shows Link suggestions (/suggestions) with open count for gatekeeper & admin.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { countPaletteClasses } from '@/lib/design/paletteAudit';
import type { AuthUser, UserRole } from '@/hooks/useAuth';

const dict = DICTIONARIES.en as Record<string, string>;

const h = vi.hoisted(() => ({
  user: null as AuthUser | null,
  activePath: '/',
  openCount: 3 as number | undefined,
  countCalls: [] as Array<{ userId: string; enabled: boolean }>,
}));

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) =>
      (dict[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => String(p?.[n] ?? '')),
    setLocaleAndPersist: vi.fn(),
    supportedLocales: ['en'],
    localeLabels: { en: 'English' },
  }),
}));
vi.mock('@/hooks/useActivePath', () => ({
  useActivePath: () => ({
    isActive: (href: string) => h.activePath === href,
  }),
}));
vi.mock('@/context/SidebarContext', () => ({
  useSidebar: () => ({ isOpen: false, setIsOpen: vi.fn() }),
}));
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: h.user }),
}));
vi.mock('@/hooks/useOpenSuggestionCount', () => ({
  useOpenSuggestionCount: (userId: string, enabled = true) => {
    h.countCalls.push({ userId, enabled });
    return { data: enabled ? h.openCount : undefined };
  },
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>{children}</a>
  ),
}));

import Sidebar from '@/components/common/Sidebar';

beforeEach(() => {
  h.user = null;
  h.activePath = '/';
  h.openCount = 3;
  h.countCalls = [];
});

afterEach(cleanup);

function setRole(role: UserRole | null) {
  h.user = role ? { id: `user-${role}`, email: `${role}@sfs.example`, role } : null;
}

describe('Sidebar reviewer Link suggestions entry (#779)', () => {
  it('shows Link suggestions with open count for gatekeepers, without Users Overview', () => {
    setRole('gatekeeper');
    const { container } = render(<Sidebar />);

    const link = screen.getByTestId('sidebar-suggestions');
    expect(link.getAttribute('href')).toBe('/suggestions');
    expect(link.textContent).toContain(dict['userMenu.linkSuggestions']);
    expect(screen.getByTestId('sidebar-suggestions-count').textContent).toBe('3');
    expect(screen.getByLabelText('3 to review')).toBeTruthy();

    expect(screen.queryByRole('link', { name: dict['nav.adminUsers'] })).toBeNull();
    expect(h.countCalls.some((c) => c.userId === 'user-gatekeeper' && c.enabled)).toBe(true);
    expect(countPaletteClasses(container.innerHTML)).toBe(0);
  });

  it('shows both Users Overview and Link suggestions for admins', () => {
    setRole('admin');
    render(<Sidebar />);

    expect(screen.getByRole('link', { name: dict['nav.adminUsers'] }).getAttribute('href')).toBe('/admin/users');
    const link = screen.getByTestId('sidebar-suggestions');
    expect(link.getAttribute('href')).toBe('/suggestions');
    expect(screen.getByTestId('sidebar-suggestions-count').textContent).toBe('3');
    expect(h.countCalls.some((c) => c.userId === 'user-admin' && c.enabled)).toBe(true);
  });

  it.each<UserRole | null>([null, 'member', 'expert'])('hides reviewer section and disables count query for %s', (role) => {
    setRole(role);
    render(<Sidebar />);

    expect(screen.queryByTestId('sidebar-suggestions')).toBeNull();
    expect(screen.queryByRole('link', { name: dict['nav.adminUsers'] })).toBeNull();
    expect(screen.queryByText(dict['nav.administration'])).toBeNull();
    expect(h.countCalls.every((c) => !c.enabled)).toBe(true);
  });

  it('omits the count pill when open suggestion count is 0 and marks /suggestions active', () => {
    setRole('gatekeeper');
    h.openCount = 0;
    h.activePath = '/suggestions';
    render(<Sidebar />);

    const link = screen.getByTestId('sidebar-suggestions');
    expect(link.className).toMatch(/\bbg-surface-2\b/);
    expect(link.className).toMatch(/\bfont-semibold\b/);
    expect(screen.queryByTestId('sidebar-suggestions-count')).toBeNull();
  });
});
