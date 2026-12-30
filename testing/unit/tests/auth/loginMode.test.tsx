// @vitest-environment jsdom
// Story 6.1.43 (#770): /auth/login defaults to magic-link and remembers password mode via cookie.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
const cookieJar = vi.hoisted(() => ({
  serverCookies: new Map<string, string>(),
}));

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ t: (k: string) => dict[k] ?? k }),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
}));
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ auth: {} }) }));
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: null } }) },
  }),
}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.serverCookies.get(name);
      return value === undefined ? undefined : { name, value };
    },
  }),
}));

import { LoginForm } from '@/components/login-form';
import LoginPage from '@/app/auth/login/page';

function clearBrowserCookies() {
  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0]?.trim();
    if (name) document.cookie = `${name}=; Path=/; Max-Age=0`;
  }
}

beforeEach(() => {
  cookieJar.serverCookies.clear();
  clearBrowserCookies();
});

afterEach(() => {
  cleanup();
  cookieJar.serverCookies.clear();
  clearBrowserCookies();
});

describe('LoginForm login mode persistence (#770)', () => {
  it('defaults to magic-link mode when no cookie is present', () => {
    render(<LoginForm />);
    expect(screen.getByRole('button', { name: dict['auth.login.sendMagicLink'] })).toBeTruthy();
    expect(document.getElementById('password')).toBeNull();
  });

  it('persists sfs_login_mode=password in document.cookie when switching to password mode', () => {
    render(<LoginForm />);
    fireEvent.click(screen.getByRole('button', { name: dict['auth.login.switchToPassword'] }));

    expect(document.getElementById('password')).toBeInstanceOf(HTMLInputElement);
    expect(document.cookie).toContain('sfs_login_mode=password');

    // A fresh mount in the same browser opens straight in password mode.
    cleanup();
    render(<LoginForm />);
    expect(document.getElementById('password')).toBeInstanceOf(HTMLInputElement);
    expect(screen.getByRole('button', { name: dict['auth.login.switchToMagicLink'] })).toBeTruthy();
  });

  it('updates cookie back to magic-link when switching back from password mode', () => {
    document.cookie = 'sfs_login_mode=password; Path=/';
    render(<LoginForm />);
    expect(document.getElementById('password')).toBeInstanceOf(HTMLInputElement);

    fireEvent.click(screen.getByRole('button', { name: dict['auth.login.switchToMagicLink'] }));
    expect(document.getElementById('password')).toBeNull();
    expect(document.cookie).toContain('sfs_login_mode=magic-link');

    cleanup();
    render(<LoginForm />);
    expect(document.getElementById('password')).toBeNull();
    expect(screen.getByRole('button', { name: dict['auth.login.sendMagicLink'] })).toBeTruthy();
  });

  it('ignores unknown sfs_login_mode cookie values and falls back to magic-link', () => {
    document.cookie = 'sfs_login_mode=unexpected; Path=/';
    render(<LoginForm />);
    expect(document.getElementById('password')).toBeNull();
    expect(screen.getByRole('button', { name: dict['auth.login.sendMagicLink'] })).toBeTruthy();
  });

  it('hydrates directly into password mode from the server cookie on /auth/login', async () => {
    cookieJar.serverCookies.set('sfs_login_mode', 'password');
    const view = await LoginPage({ searchParams: Promise.resolve({}) });
    render(view);
    expect(document.getElementById('password')).toBeInstanceOf(HTMLInputElement);
    expect(screen.getByRole('button', { name: dict['auth.login.switchToMagicLink'] })).toBeTruthy();
  });
});
