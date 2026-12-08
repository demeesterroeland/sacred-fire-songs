// @vitest-environment jsdom
// #845: a password sign-in passes /auth/continue, which asks a member without a name for it.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { LoginForm } from '@/components/login-form';
import { DICTIONARIES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
const push = vi.fn();
let query = '';

vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ t: (k: string) => dict[k] ?? k }) }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(query),
}));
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
  await waitFor(() => expect(push).toHaveBeenCalledTimes(1));
  return push.mock.calls[0][0];
};

describe('LoginForm after a password sign-in', () => {
  it('goes on through /auth/continue with the page to return to', async () => {
    expect(await signIn('/songs/abc')).toBe('/auth/continue?next=%2Fsongs%2Fabc');
  });

  it.each([null, '//evil.example', 'https://evil.example'])('heads home for next=%j', async (next) => {
    expect(await signIn(next)).toBe('/auth/continue');
  });
});
