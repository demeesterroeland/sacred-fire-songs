import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

let getUserResult: { data: { user: unknown }; error: unknown };
const getUser = vi.fn(async () => getUserResult);
vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(() => ({ auth: { getUser } })),
}));

import { updateSession } from '@/lib/supabase/proxy';

const FLAGGED = { id: 'u1', app_metadata: { must_change_password: true } };
const FREE = { id: 'u1', app_metadata: { provider: 'email' } };
const BANNED = { name: 'AuthApiError', status: 403, code: 'user_banned', message: 'User is banned' };

function request(path: string, init: { method?: string; headers?: Record<string, string> } = {}) {
  return new NextRequest(`http://localhost${path}`, {
    method: init.method ?? 'GET',
    headers: { cookie: 'sb-auth-token=abc; other=keep', ...init.headers },
  });
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://127.0.0.1:54321';
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'k';
  getUserResult = { data: { user: FLAGGED }, error: null };
});

describe('proxy: forced password change (Story 3.6.10)', () => {
  it('sends a page request to the password page and keeps the page in next=', async () => {
    const response = await updateSession(request('/songs?category=x'));
    expect(response.status).toBe(307);
    const location = new URL(response.headers.get('location')!);
    expect(location.pathname).toBe('/auth/update-password');
    expect(location.searchParams.get('next')).toBe('/songs?category=x');
    expect(location.searchParams.get('message')).toBe('password_change_required');
  });

  it('also redirects an RSC navigation request', async () => {
    const response = await updateSession(request('/library?_rsc=1abc', { headers: { rsc: '1' } }));
    const location = new URL(response.headers.get('location')!);
    expect(location.pathname).toBe('/auth/update-password');
    expect(location.searchParams.get('next')).toBe('/library');
  });

  it('does not redirect the password page itself (no loop)', async () => {
    const response = await updateSession(request('/auth/update-password?message=password_change_required&next=%2Fsongs'));
    expect(response.headers.get('location')).toBeNull();
    expect(response.status).toBe(200);
  });

  it('adds the notice to the password page when it is opened without it', async () => {
    const response = await updateSession(request('/auth/update-password?next=%2Fsongs'));
    const location = new URL(response.headers.get('location')!);
    expect(location.pathname).toBe('/auth/update-password');
    expect(location.searchParams.get('message')).toBe('password_change_required');
    expect(location.searchParams.get('next')).toBe('/songs');
  });

  it('lets the password endpoint through', async () => {
    const response = await updateSession(request('/auth/update-password/submit', { method: 'POST' }));
    expect(response.headers.get('location')).toBeNull();
    expect(response.status).toBe(200);
  });

  it('refuses a server action POST with 403, on another page and on the password page', async () => {
    for (const path of ['/songs/abc', '/auth/update-password', '/admin/users']) {
      const response = await updateSession(request(path, { method: 'POST', headers: { 'next-action': 'abc123' } }));
      expect(response.status, path).toBe(403);
      expect(await response.json()).toEqual({ error: 'password_change_required' });
    }
  });

  it('keeps the same-origin Supabase API working for sign-out but refuses data and password updates', async () => {
    expect((await updateSession(request('/supabase-api/auth/v1/logout', { method: 'POST' }))).status).toBe(200);
    expect((await updateSession(request('/supabase-api/auth/v1/user'))).status).toBe(200);
    expect((await updateSession(request('/supabase-api/rest/v1/songs'))).status).toBe(403);
    expect((await updateSession(request('/supabase-api/auth/v1/user', { method: 'PUT' }))).status).toBe(403);
  });

  it('forwards session cookies refreshed by getUser on a redirect', async () => {
    const { createServerClient } = await import('@supabase/ssr');
    vi.mocked(createServerClient).mockImplementationOnce(((_u: string, _k: string, opts: { cookies: { setAll: (c: unknown[]) => void } }) => ({
      auth: {
        getUser: async () => {
          opts.cookies.setAll([{ name: 'sb-auth-token', value: 'fresh', options: { path: '/' } }]);
          return getUserResult;
        },
      },
    })) as never);
    const response = await updateSession(request('/songs'));
    expect(response.status).toBe(307);
    expect(response.cookies.get('sb-auth-token')?.value).toBe('fresh');
  });

  it('lets a signed-in person without the flag through, also after the flag was cleared', async () => {
    getUserResult = { data: { user: FREE }, error: null };
    expect((await updateSession(request('/songs'))).headers.get('location')).toBeNull();
    getUserResult = { data: { user: { id: 'u1', app_metadata: { must_change_password: false } } }, error: null };
    expect((await updateSession(request('/songs'))).headers.get('location')).toBeNull();
    expect((await updateSession(request('/songs', { method: 'POST', headers: { 'next-action': 'x' } }))).status).toBe(200);
  });

  it('asks the auth server for the user on every request, so a stale token cannot keep or skip the flag', async () => {
    getUser.mockClear();
    await updateSession(request('/songs'));
    expect(getUser).toHaveBeenCalledTimes(1);
  });

  it('gives a suspended account priority: sign-out and notice, not the password page', async () => {
    getUserResult = { data: { user: null }, error: BANNED };
    const response = await updateSession(request('/songs'));
    const location = new URL(response.headers.get('location')!);
    expect(location.pathname).toBe('/auth/login');
    expect(location.searchParams.get('message')).toBe('account_suspended');
    expect(response.cookies.get('sb-auth-token')?.value).toBe('');
  });

  it('does not touch a guest', async () => {
    getUserResult = { data: { user: null }, error: { name: 'AuthSessionMissingError', message: 'Auth session missing!' } };
    expect((await updateSession(request('/songs'))).headers.get('location')).toBeNull();
    expect((await updateSession(request('/songs', { method: 'POST', headers: { 'next-action': 'x' } }))).status).toBe(200);
  });
});
