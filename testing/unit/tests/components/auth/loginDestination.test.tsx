// @vitest-environment jsdom
// #845: a password sign-in passes /auth/continue, which asks a member without a name for it.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LoginForm } from '@/components/login-form';
import { DICTIONARIES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
const push = vi.fn();
const hardNavigate = vi.fn();
let query = '';

vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ t: (k: string) => dict[k] ?? k }) }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(query),
}));
vi.mock('@/lib/auth/hardNavigate', () => ({ hardNavigate: (href: string) => hardNavigate(href) }));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ auth: { signInWithPassword: async () => ({ error: null }) } }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  query = '';
});

const signIn = async (next: string | null) => {
  query = next === null ? '' : `next=${encodeURIComponent(next)}`;
  render(<LoginForm initialMode="password" />);
  fireEvent.change(document.getElementById('email')!, { target: { value: 'member@sfs.example' } });
  fireEvent.change(document.getElementById('password')!, { target: { value: 'secret-password' } });
  fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${dict['auth.login.submit']}$`, 'i') }));
  await waitFor(() => expect(hardNavigate).toHaveBeenCalledTimes(1));
  return hardNavigate.mock.calls[0][0];
};

describe('LoginForm after a password sign-in', () => {
  // #967: a full document load, so a script a guest page loaded (the optional analytics tag) does not outlive the sign-in.
  it('leaves with a full page load, not a soft navigation', async () => {
    await signIn('/songs/abc');
    expect(push).not.toHaveBeenCalled();
  });

  it('goes on through /auth/continue with the page to return to', async () => {
    expect(await signIn('/songs/abc')).toBe('/auth/continue?next=%2Fsongs%2Fabc');
  });

  it.each([null, '//evil.example', 'https://evil.example'])('heads home for next=%j', async (next) => {
    expect(await signIn(next)).toBe('/auth/continue');
  });
});
