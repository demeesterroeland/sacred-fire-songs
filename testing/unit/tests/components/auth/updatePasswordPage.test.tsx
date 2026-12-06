// @vitest-environment jsdom
// Story 3.6.10 (#719): the "Choose a new password" page (forced change after a one-time password, and the
// reset by e-mail). It sends the new password to the server endpoint; it never calls updateUser itself.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
let query = '';
const push = vi.fn();
const navigate = vi.fn();
const refresh = vi.fn();
const signOut = vi.fn();
const updateUser = vi.fn();
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ t: (k: string) => dict[k] ?? k }) }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, refresh }),
  useSearchParams: () => new URLSearchParams(query),
}));
// A full document load drops the client router's cache, which holds the redirects of prefetched links (#719).
vi.mock('@/lib/auth/hardNavigate', () => ({ hardNavigate: (href: string) => navigate(href) }));
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ auth: { signOut, updateUser } }) }));

import UpdatePassword from '@/app/auth/update-password/page';

const fetchMock = vi.fn();
function answer(status: number, body: unknown) {
  fetchMock.mockResolvedValue({ ok: status >= 200 && status < 300, status, json: async () => body });
}
function fill(password: string, confirm = password) {
  fireEvent.change(document.getElementById('password')!, { target: { value: password } });
  fireEvent.change(document.getElementById('confirmPassword')!, { target: { value: confirm } });
}
const submit = () => fireEvent.click(screen.getByRole('button', { name: dict['settings.security.updatePassword'] }));

beforeEach(() => {
  query = '';
  push.mockReset();
  navigate.mockReset();
  refresh.mockReset();
  signOut.mockReset().mockResolvedValue({ error: null });
  updateUser.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Choose a new password page', () => {
  it('is titled "Choose a new password"', () => {
    render(<UpdatePassword />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(dict['auth.updatePassword.chooseTitle']);
  });

  it('explains why the person is here after the redirect, and offers sign-out', async () => {
    query = 'message=password_change_required&next=%2Fsongs';
    render(<UpdatePassword />);
    expect(screen.getByRole('status').textContent).toBe(dict['auth.notice.passwordChangeRequired']);
    fireEvent.click(screen.getByRole('button', { name: dict['userMenu.signOut'] }));
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/auth/login'));
    expect(push).not.toHaveBeenCalled();
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it('without that notice it keeps the link back to sign-in and shows no sign-out button', () => {
    render(<UpdatePassword />);
    expect(screen.getByRole('link', { name: dict['auth.signInLink'] }).getAttribute('href')).toBe('/auth/login');
    expect(screen.queryByRole('button', { name: dict['userMenu.signOut'] })).toBeNull();
  });

  it('refuses two different passwords without calling the server', () => {
    render(<UpdatePassword />);
    fill('My-own#Pass-2026', 'Different#Pass-2026');
    submit();
    expect(screen.getByRole('alert').textContent).toBe(dict['settings.security.mismatch']);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends the password as JSON to the endpoint and goes to the app afterwards', async () => {
    answer(200, { ok: true, forced: true, signedIn: true });
    render(<UpdatePassword />);
    fill('My-own#Pass-2026');
    submit();
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/'));
    // Never the client router: it would reuse the prefetched redirect back to this page.
    expect(push).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledWith('/auth/update-password/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: 'My-own#Pass-2026' }),
    });
    expect(refresh).not.toHaveBeenCalled();
    expect(updateUser).not.toHaveBeenCalled();
  });

  it('goes back to the page the person wanted (next=), but only a safe one', async () => {
    for (const [next, expected] of [
      ['/songs/abc?x=1', '/songs/abc?x=1'],
      ['//evil.example', '/'],
      ['https://evil.example', '/'],
      ['/auth/update-password?message=x', '/'],
    ] as const) {
      navigate.mockReset();
      cleanup();
      query = `message=password_change_required&next=${encodeURIComponent(next)}`;
      answer(200, { ok: true, forced: true, signedIn: true });
      render(<UpdatePassword />);
      fill('My-own#Pass-2026');
      submit();
      await waitFor(() => expect(navigate).toHaveBeenCalledWith(expected));
    }
  });

  it('sends the person to sign-in when the server could not sign them in again (the new password is set)', async () => {
    query = 'next=%2Fsongs';
    answer(200, { ok: true, forced: true, signedIn: false });
    render(<UpdatePassword />);
    fill('My-own#Pass-2026');
    submit();
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/auth/login?next=%2Fsongs'));
  });

  it.each([
    [422, 'samePassword', 'errors.auth.samePassword'],
    [422, 'weakPassword', 'errors.auth.weakPassword'],
    [422, 'tooLong', 'auth.updatePassword.tooLong'],
    [429, 'rateLimited', 'errors.auth.rateLimited'],
    [403, 'accountSuspended', 'errors.auth.accountSuspended'],
    [503, 'unavailable', 'common.errorOccurred'],
    [503, 'notConfigured', 'auth.updatePassword.notConfigured'],
    [401, 'unauthenticated', 'errors.notSignedIn'],
    [500, 'failed', 'common.errorOccurred'],
    [400, 'invalid', 'common.errorOccurred'],
  ])('shows the translated sentence for %i %s and stays on the page', async (status, error, key) => {
    answer(status, { ok: false, error });
    render(<UpdatePassword />);
    fill('My-own#Pass-2026');
    submit();
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(dict[key]));
    expect(navigate).not.toHaveBeenCalled();
  });

  it('shows the network sentence when the request itself fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    render(<UpdatePassword />);
    fill('My-own#Pass-2026');
    submit();
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(dict['errors.network']));
  });
});
