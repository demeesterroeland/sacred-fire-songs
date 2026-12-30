import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

let getUserResult: { data: { user: unknown }; error: unknown };
vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(() => ({ auth: { getUser: vi.fn(async () => getUserResult) } })),
}));

import { updateSession } from '@/lib/supabase/proxy';

const BANNED = { name: 'AuthApiError', status: 403, code: 'user_banned', message: 'User is banned' };

function request(path: string, cookie = 'sb-auth-token=abc; sb-auth-token.0=def; other=keep') {
  return new NextRequest(`http://localhost${path}`, { headers: { cookie } });
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://127.0.0.1:54321';
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'k';
  getUserResult = { data: { user: null }, error: BANNED };
});

describe('proxy: suspended account (Story 3.6.3)', () => {
  it('signs a banned user out and sends them to sign-in with the reason', async () => {
    const response = await updateSession(request('/songs'));
    expect(response.status).toBe(307);
    const location = new URL(response.headers.get('location')!);
    expect(location.pathname).toBe('/auth/login');
    expect(location.searchParams.get('message')).toBe('account_suspended');
    expect(response.cookies.get('sb-auth-token')?.value).toBe('');
    expect(response.cookies.get('sb-auth-token.0')?.value).toBe('');
    expect(response.cookies.get('other')).toBeUndefined();
  });

  it('does not redirect on the sign-in page itself (no loop) but still clears the session', async () => {
    const response = await updateSession(request('/auth/login'));
    expect(response.headers.get('location')).toBeNull();
    expect(response.cookies.get('sb-auth-token')?.value).toBe('');
  });

  it('opens the page to keep the account on a device that is still signed in (Story 3.6.14, #912)', async () => {
    const response = await updateSession(request('/auth/keep-account?account=a&token=b'));
    expect(response.headers.get('location')).toBeNull();
    expect(response.cookies.get('sb-auth-token')?.value).toBe('');
  });

  it('leaves a signed-in user alone', async () => {
    getUserResult = { data: { user: { id: 'u1' } }, error: null };
    const response = await updateSession(request('/songs'));
    expect(response.headers.get('location')).toBeNull();
    expect(response.cookies.get('sb-auth-token')).toBeUndefined();
  });

  it('keeps sending a guest on a protected page to sign-in with the login-required notice', async () => {
    getUserResult = { data: { user: null }, error: { name: 'AuthSessionMissingError', message: 'Auth session missing!' } };
    const response = await updateSession(request('/admin/users', ''));
    const location = new URL(response.headers.get('location')!);
    expect(location.searchParams.get('message')).toBe('login_required');
  });
});
