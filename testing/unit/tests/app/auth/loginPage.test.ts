// #845: someone who is already signed in and opens sign-in (the button on the error page after opening a
// link twice) still passes the name check.
import { describe, expect, it, vi } from 'vitest';

const redirect = vi.fn((href: string) => {
  throw new Error(`redirect:${href}`);
});

vi.mock('next/navigation', () => ({ redirect }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) } }),
}));
vi.mock('@/components/login-form', () => ({ LoginForm: () => null }));
vi.mock('@/components/common/BackButton', () => ({ BackButton: () => null }));
vi.mock('@/components/sign-up-form', () => ({ SignUpForm: () => null }));

const { default: Login } = await import('@/app/auth/login/page');
const { default: SignUp } = await import('@/app/auth/sign-up/page');

describe('/auth/login for a signed-in person', () => {
  it.each([
    ['/songs/abc', '/auth/continue?next=%2Fsongs%2Fabc'],
    [undefined, '/auth/continue'],
    ['//evil.example', '/auth/continue'],
  ])('goes on through the name check (next=%s)', async (next, expected) => {
    redirect.mockClear();
    await expect(Login({ searchParams: Promise.resolve({ next }) })).rejects.toThrow('redirect:');
    expect(redirect.mock.calls[0][0]).toBe(expected);
  });
});

describe('/auth/sign-up for a signed-in person', () => {
  it.each([
    ['/songs/abc', '/auth/continue?next=%2Fsongs%2Fabc'],
    [undefined, '/auth/continue'],
  ])('goes on through the name check too (next=%s)', async (next, expected) => {
    redirect.mockClear();
    await expect(SignUp({ searchParams: Promise.resolve({ next }) })).rejects.toThrow('redirect:');
    expect(redirect.mock.calls[0][0]).toBe(expected);
  });
});
