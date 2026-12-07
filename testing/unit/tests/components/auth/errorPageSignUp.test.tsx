// @vitest-environment jsdom
// #715 review: what the error page of a sign-up link offers, depending on the failure and on who is signed in.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
let query = '';
const getUser = vi.fn();

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    t: (k: string, params: Record<string, string> = {}) =>
      (dict[k] ?? k).replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match),
  }),
}));
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(query) }));
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ auth: { getUser } }) }));

import AuthErrorPage from '@/app/auth/error/page';

beforeEach(() => {
  query = 'reason=otp_expired&flow=signup&next=%2Fsongs%2Fabc';
  getUser.mockResolvedValue({ data: { user: null } });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('error page of a sign-up link: the title fits the sentence', () => {
  it.each(['user_banned', 'over_request_rate_limit'])('does not say "Sign in to continue" over %s', (reason) => {
    query = `reason=${reason}&flow=signup`;
    render(<AuthErrorPage />);
    expect(screen.getByRole('heading').textContent).toBe(dict['auth.error.title']);
    expect(screen.queryAllByRole('link', { name: dict['auth.signInLink'] })).toHaveLength(0);
    expect(screen.getByRole('link', { name: dict['auth.error.backToLogin'] }).getAttribute('href')).toBe('/auth/login');
  });

  it('keeps it for a used or expired link', () => {
    render(<AuthErrorPage />);
    expect(screen.getByRole('heading').textContent).toBe(dict['auth.error.signUpTitle']);
    expect(screen.getByRole('link', { name: dict['auth.signInLink'] }).getAttribute('href')).toBe('/auth/login?next=%2Fsongs%2Fabc');
  });
});
