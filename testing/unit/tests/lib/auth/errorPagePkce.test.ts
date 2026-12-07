// @vitest-environment jsdom
// #715: the Supabase browser client reads `?code=` on ANY page as an authorization code. If the error page's
// address used that name, opening it in the browser that signed up would send the value to the token endpoint
// and delete the stored PKCE verifier, so a still valid link could never sign that browser in.
import { createBrowserClient } from '@supabase/ssr';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { authErrorPath, INVITE_FLOW, SIGNUP_FLOW } from '@/lib/auth/notice';

const requests: string[] = [];
const fetchStub = vi.fn(async (input: RequestInfo | URL) => {
  requests.push(String(input));
  return new Response(JSON.stringify({}), { status: 200, headers: { 'content-type': 'application/json' } });
});

const browserClient = () =>
  createBrowserClient('http://localhost:54321', 'test-key', {
    isSingleton: false,
    cookieOptions: { name: 'sb-auth-token' },
    global: { fetch: fetchStub as unknown as typeof fetch },
  });

const verifierStored = () => document.cookie.includes('sb-auth-token-code-verifier=');

describe('opening the error page in a browser with a pending sign-up', () => {
  afterEach(() => {
    for (const pair of document.cookie.split(';')) document.cookie = `${pair.split('=')[0].trim()}=; Max-Age=0; Path=/`;
    window.history.replaceState(null, '', '/');
    requests.length = 0;
  });

  it.each([
    authErrorPath('otp_expired'),
    authErrorPath('missing_params'),
    authErrorPath('otp_expired', INVITE_FLOW),
    // The browser keeps the fragment of the auth server's redirect on the way to our error page.
    `${authErrorPath('otp_expired', SIGNUP_FLOW, '/songs/abc')}#error=access_denied&error_code=otp_expired&sb=`,
  ])('keeps the verifier and calls no token endpoint (%s)', async (path) => {
    await browserClient().auth.signInWithOtp({ email: 'new@sfs.example' });
    expect(verifierStored()).toBe(true);
    requests.length = 0;

    window.history.replaceState(null, '', path);
    await browserClient().auth.initialize();

    expect(requests.filter((url) => url.includes('/token'))).toEqual([]);
    expect(verifierStored()).toBe(true);
  });
});
