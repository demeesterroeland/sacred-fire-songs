import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

/**
 * Story 3.6.10 (#719): POST /auth/update-password/submit wires `changePassword` to the session cookies,
 * the secret-key client and a throwaway probe client, and maps the result to an HTTP answer.
 */
const user = { id: 'u1', email: 'mia@sfs.example', app_metadata: { must_change_password: true } };
const serverAuth = {
  getUser: vi.fn(),
  updateUser: vi.fn(),
  signInWithPassword: vi.fn(),
};
const probeAuth = { signInWithPassword: vi.fn(), signOut: vi.fn() };
const updateUserById = vi.fn();
let secretKeyConfigured = true;

vi.mock('@/lib/supabase/server', () => ({ createClient: vi.fn(async () => ({ auth: serverAuth })) }));
vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: vi.fn(() => (secretKeyConfigured ? { auth: { admin: { updateUserById } } } : null)),
}));
vi.mock('@supabase/supabase-js', () => ({ createClient: vi.fn(() => ({ auth: probeAuth })) }));

type Route = typeof import('@/app/auth/update-password/submit/route');
let POST: Route['POST'];
beforeAll(async () => {
  const path = '@/app/auth/update-password/submit/route';
  const loaded = await import(path).catch(() => null);
  expect(loaded?.POST, 'the route must export POST').toBeTypeOf('function');
  POST = loaded.POST;
});

function post(body: unknown, headers: Record<string, string> = { 'content-type': 'application/json' }) {
  return new NextRequest('http://localhost/auth/update-password/submit', {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  secretKeyConfigured = true;
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://127.0.0.1:54321';
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'k';
  serverAuth.getUser.mockResolvedValue({ data: { user }, error: null });
  serverAuth.updateUser.mockResolvedValue({ error: null });
  serverAuth.signInWithPassword.mockResolvedValue({ error: null });
  probeAuth.signInWithPassword.mockResolvedValue({ data: { session: null }, error: { code: 'invalid_credentials', message: 'no' } });
  probeAuth.signOut.mockResolvedValue({ error: null });
  updateUserById.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
});

describe('POST /auth/update-password/submit', () => {
  it('changes the password of the signed-in person and answers ok', async () => {
    const response = await POST(post({ password: 'My-own#Pass-2026' }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, forced: true, signedIn: true });
    expect(updateUserById).toHaveBeenCalledWith('u1', {
      password: 'My-own#Pass-2026',
      app_metadata: { must_change_password: null },
      user_metadata: { password_set: true },
    });
  });

  it('answers 422 samePassword when the new password is the one-time password, and ends the probe session', async () => {
    probeAuth.signInWithPassword.mockResolvedValue({ data: { session: { access_token: 't' } }, error: null });
    const response = await POST(post({ password: 'the-one-time-password' }));
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ ok: false, error: 'samePassword' });
    expect(updateUserById).not.toHaveBeenCalled();
    expect(probeAuth.signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('fails closed when the probe cannot tell: only invalid_credentials means "a different password"', async () => {
    probeAuth.signInWithPassword.mockResolvedValue({ data: { session: null }, error: { code: 'over_request_rate_limit', status: 429, message: 'slow down' } });
    const limited = await POST(post({ password: 'My-own#Pass-2026' }));
    expect(limited.status).toBe(429);
    expect(await limited.json()).toEqual({ ok: false, error: 'rateLimited' });

    probeAuth.signInWithPassword.mockResolvedValue({ data: { session: null }, error: { name: 'AuthRetryableFetchError', status: 502, message: 'bad gateway' } });
    const down = await POST(post({ password: 'My-own#Pass-2026' }));
    expect(down.status).toBe(503);
    expect(await down.json()).toEqual({ ok: false, error: 'unavailable' });

    probeAuth.signInWithPassword.mockRejectedValue(new Error('timeout'));
    expect((await POST(post({ password: 'My-own#Pass-2026' }))).status).toBe(503);
    expect(updateUserById).not.toHaveBeenCalled();
  });

  it('does not end a session when the probe sign-in failed (nothing was opened)', async () => {
    await POST(post({ password: 'My-own#Pass-2026' }));
    expect(probeAuth.signOut).not.toHaveBeenCalled();
  });

  it('answers 503 notConfigured when the secret key is not set', async () => {
    secretKeyConfigured = false;
    const response = await POST(post({ password: 'My-own#Pass-2026' }));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ ok: false, error: 'notConfigured' });
  });

  it('answers 401 for a signed-out caller', async () => {
    serverAuth.getUser.mockResolvedValue({ data: { user: null }, error: { message: 'Auth session missing!' } });
    const response = await POST(post({ password: 'My-own#Pass-2026' }));
    expect(response.status).toBe(401);
    expect(updateUserById).not.toHaveBeenCalled();
  });

  it('refuses a body that is not JSON, or has no JSON content type (a cross-site form post), with 4xx and no change', async () => {
    expect((await POST(post({ password: 'x' }, { 'content-type': 'application/x-www-form-urlencoded' }))).status).toBe(415);
    expect((await POST(post('password=x', { 'content-type': 'text/plain' }))).status).toBe(415);
    expect((await POST(post('{not json'))).status).toBe(400);
    expect((await POST(post({ password: 42 }))).status).toBe(400);
    expect(updateUserById).not.toHaveBeenCalled();
    expect(serverAuth.updateUser).not.toHaveBeenCalled();
  });

  it('answers 422 tooLong for a password over 72 bytes', async () => {
    const response = await POST(post({ password: 'é'.repeat(37) }));
    expect(response.status).toBe(422);
    expect(await response.json()).toEqual({ ok: false, error: 'tooLong' });
  });

  it('passes known auth errors on with a fitting status', async () => {
    updateUserById.mockResolvedValue({ data: { user: null }, error: { code: 'user_banned', message: 'banned' } });
    const banned = await POST(post({ password: 'My-own#Pass-2026' }));
    expect(banned.status).toBe(403);
    expect(await banned.json()).toEqual({ ok: false, error: 'accountSuspended' });
    updateUserById.mockResolvedValue({ data: { user: null }, error: { code: 'session_not_found', message: 'gone' } });
    expect((await POST(post({ password: 'My-own#Pass-2026' }))).status).toBe(401);
  });

  it('never takes a user id from the request body', async () => {
    await POST(post({ password: 'My-own#Pass-2026', userId: 'someone-else', id: 'someone-else' }));
    expect(updateUserById).toHaveBeenCalledWith('u1', expect.anything());
  });

  it('is never cached', async () => {
    const response = await POST(post({ password: 'My-own#Pass-2026' }));
    expect(response.headers.get('cache-control')).toBe('no-store');
  });
});
