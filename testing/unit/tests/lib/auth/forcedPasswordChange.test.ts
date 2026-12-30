import { beforeAll, describe, expect, it } from 'vitest';

type Mod = typeof import('@/lib/auth/forcedPasswordChange');
let mod: Mod;
// Loaded dynamically so a missing module is an assertion failure (red), not an import error.
beforeAll(async () => {
  const path = '@/lib/auth/forcedPasswordChange';
  const loaded = await import(path).catch(() => null);
  expect(loaded?.forcedPasswordDecision, 'lib/auth/forcedPasswordChange must export forcedPasswordDecision').toBeTypeOf('function');
  mod = loaded as Mod;
});
const FORCED_PASSWORD_PATH = '/auth/update-password';
// The redirect names the reason with a known notice code, so the page can explain it (never trusted for access).
const PAGE = `${FORCED_PASSWORD_PATH}?message=password_change_required`;
const CHANGE_PASSWORD_ENDPOINT = '/auth/update-password/submit';
const mustChangePassword: Mod['mustChangePassword'] = (u) => mod.mustChangePassword(u);

/**
 * Story 3.6.10 (#719): while `app_metadata.must_change_password` is true the person may only reach the
 * "Choose a new password" page, the endpoint behind it, sign-out and the e-mail link handlers.
 */
const decide = (method: string, pathname: string, search = '') => mod.forcedPasswordDecision({ method, pathname, search });

describe('mustChangePassword', () => {
  it('is true only for the strict boolean in app_metadata', () => {
    expect(mustChangePassword({ app_metadata: { must_change_password: true } })).toBe(true);
    expect(mustChangePassword({ app_metadata: { must_change_password: false } })).toBe(false);
    expect(mustChangePassword({ app_metadata: { must_change_password: 'true' } })).toBe(false);
    expect(mustChangePassword({ app_metadata: {} })).toBe(false);
    expect(mustChangePassword({})).toBe(false);
    expect(mustChangePassword(null)).toBe(false);
  });

  it('never reads user_metadata, which the user can edit', () => {
    expect(mustChangePassword({ user_metadata: { must_change_password: true } } as never)).toBe(false);
  });
});

describe('forcedPasswordDecision: page navigations', () => {
  it('redirects every other page to the password page and keeps the page in next=', () => {
    const d = decide('GET', '/songs', '?category=x');
    expect(d).toEqual({ kind: 'redirect', href: `${PAGE}&next=${encodeURIComponent('/songs?category=x')}` });
  });

  it('leaves out next= for the home page', () => {
    expect(decide('GET', '/')).toEqual({ kind: 'redirect', href: PAGE });
  });

  it('drops the Next.js _rsc cache-busting parameter from next=', () => {
    expect(decide('GET', '/songs', '?_rsc=abc12')).toEqual({ kind: 'redirect', href: `${PAGE}&next=${encodeURIComponent('/songs')}` });
    expect(decide('GET', '/songs', '?a=1&_rsc=abc12')).toEqual({ kind: 'redirect', href: `${PAGE}&next=${encodeURIComponent('/songs?a=1')}` });
  });

  it('redirects the sign-in and account pages too (no way around the password page)', () => {
    expect(decide('GET', '/auth/login').kind).toBe('redirect');
    expect(decide('GET', '/account/settings').kind).toBe('redirect');
    expect(decide('HEAD', '/admin/users').kind).toBe('redirect');
  });

  it('allows the password page itself when it carries the notice, with next= and a trailing slash (no loop)', () => {
    expect(decide('GET', FORCED_PASSWORD_PATH, '?message=password_change_required')).toEqual({ kind: 'allow' });
    expect(decide('GET', FORCED_PASSWORD_PATH, '?message=password_change_required&next=%2Fsongs')).toEqual({ kind: 'allow' });
    expect(decide('GET', `${FORCED_PASSWORD_PATH}/`, '?message=password_change_required')).toEqual({ kind: 'allow' });
  });

  it('adds the notice when a flagged person opens the password page without it (reset link, typed address), keeping next=', () => {
    expect(decide('GET', FORCED_PASSWORD_PATH)).toEqual({ kind: 'redirect', href: PAGE });
    expect(decide('GET', FORCED_PASSWORD_PATH, '?next=%2Fsongs%3Fx%3D1')).toEqual({ kind: 'redirect', href: `${PAGE}&next=${encodeURIComponent('/songs?x=1')}` });
    expect(decide('GET', FORCED_PASSWORD_PATH, '?message=login_required')).toEqual({ kind: 'redirect', href: PAGE });
    expect(decide('GET', `${FORCED_PASSWORD_PATH}/`)).toEqual({ kind: 'redirect', href: PAGE });
    // The redirect target is allowed itself: one hop, no loop.
    expect(decide('GET', FORCED_PASSWORD_PATH, '?message=password_change_required')).toEqual({ kind: 'allow' });
  });

  it('allows the e-mail link handlers, so a reset link still lands on the password page', () => {
    expect(decide('GET', '/auth/confirm', '?token_hash=x&type=recovery')).toEqual({ kind: 'allow' });
    expect(decide('GET', '/auth/callback', '?code=x')).toEqual({ kind: 'allow' });
    expect(decide('GET', '/auth/error', '?code=x')).toEqual({ kind: 'allow' });
  });

  it('does not allow look-alike paths', () => {
    expect(decide('GET', `${FORCED_PASSWORD_PATH}/extra`).kind).toBe('redirect');
    expect(decide('GET', '/auth/update-password-x').kind).toBe('redirect');
    expect(decide('GET', '/auth/confirm/x').kind).toBe('redirect');
  });
});

describe('forcedPasswordDecision: requests that are not page navigations', () => {
  it('allows only the password endpoint for POST', () => {
    expect(decide('POST', CHANGE_PASSWORD_ENDPOINT)).toEqual({ kind: 'allow' });
  });

  it('denies a server action or any other POST, also on the allowed password page', () => {
    expect(decide('POST', '/songs/abc')).toEqual({ kind: 'deny' });
    expect(decide('POST', FORCED_PASSWORD_PATH)).toEqual({ kind: 'deny' });
    expect(decide('POST', '/admin/users')).toEqual({ kind: 'deny' });
    expect(decide('PUT', '/anything')).toEqual({ kind: 'deny' });
    expect(decide('DELETE', '/anything')).toEqual({ kind: 'deny' });
    expect(decide('OPTIONS', '/anything')).toEqual({ kind: 'deny' });
  });

  it('treats a GET on the password endpoint as a page navigation (it is POST only)', () => {
    expect(decide('GET', CHANGE_PASSWORD_ENDPOINT).kind).toBe('redirect');
  });
});

describe('forcedPasswordDecision: same-origin Supabase API proxy', () => {
  it('allows only sign-out, token refresh and reading the user', () => {
    expect(decide('POST', '/supabase-api/auth/v1/logout')).toEqual({ kind: 'allow' });
    expect(decide('POST', '/supabase-api/auth/v1/token', '?grant_type=refresh_token')).toEqual({ kind: 'allow' });
    expect(decide('GET', '/supabase-api/auth/v1/user')).toEqual({ kind: 'allow' });
  });

  it('allows the verify link (reset and magic links open it through the proxy), GET only', () => {
    expect(decide('GET', '/supabase-api/auth/v1/verify', '?token=x&type=recovery&redirect_to=http%3A%2F%2Fapp.test%2Fauth%2Fconfirm')).toEqual({ kind: 'allow' });
    expect(decide('POST', '/supabase-api/auth/v1/verify')).toEqual({ kind: 'deny' });
    expect(decide('GET', '/supabase-api/auth/v1/verify/x')).toEqual({ kind: 'deny' });
  });

  it('denies (no redirect) everything else, so data stays out of reach and the password cannot be changed around the endpoint', () => {
    expect(decide('PUT', '/supabase-api/auth/v1/user')).toEqual({ kind: 'deny' });
    expect(decide('GET', '/supabase-api/rest/v1/songs')).toEqual({ kind: 'deny' });
    expect(decide('POST', '/supabase-api/rest/v1/rpc/x')).toEqual({ kind: 'deny' });
    expect(decide('GET', '/supabase-api/storage/v1/object/x')).toEqual({ kind: 'deny' });
    expect(decide('GET', '/supabase-api/auth/v1/user%2f..%2f..%2frest%2fv1%2fsongs')).toEqual({ kind: 'deny' });
    expect(decide('GET', '/supabase-api/auth/v1/user/x')).toEqual({ kind: 'deny' });
  });
});
