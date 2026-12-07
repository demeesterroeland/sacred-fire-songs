// @vitest-environment jsdom
// #715 review: what the error page of a sign-up link offers, depending on the failure and on who is signed in.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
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

// The sign-in page sends a signed-in person straight on, so the page says which account "going on" means.
describe('error page of a sign-up link for someone who is signed in', () => {
  const signedInLine = 'You are signed in as other@sfs.example.';

  beforeEach(() => {
    getUser.mockResolvedValue({ data: { user: { id: 'u2', email: 'other@sfs.example' } } });
  });

  it('names the account and offers to continue in it', async () => {
    render(<AuthErrorPage />);
    await waitFor(() => expect(screen.queryAllByText(signedInLine, { exact: false })).toHaveLength(1));
    expect(screen.getByRole('link', { name: 'Continue' }).getAttribute('href')).toBe('/auth/login?next=%2Fsongs%2Fabc');
    expect(screen.queryAllByRole('link', { name: dict['auth.signInLink'] })).toHaveLength(0);
  });

  it('says nothing about an account to a signed-out visitor', async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    render(<AuthErrorPage />);
    await waitFor(() => expect(getUser).toHaveBeenCalled());
    expect(screen.queryAllByText(/signed in as/)).toHaveLength(0);
    expect(screen.queryAllByRole('link', { name: dict['auth.signInLink'] })).toHaveLength(1);
  });

  it('still shows the page when the session cannot be read', async () => {
    getUser.mockRejectedValue(new Error('offline'));
    render(<AuthErrorPage />);
    await waitFor(() => expect(getUser).toHaveBeenCalled());
    expect(screen.queryAllByRole('link', { name: dict['auth.signInLink'] })).toHaveLength(1);
  });
});
