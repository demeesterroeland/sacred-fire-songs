// Story 6.2.27 (#632): /auth/confirm verifies a token hash on the server and only redirects to same-site paths.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const verifyOtp = vi.fn();
const exchangeCodeForSession = vi.fn();

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { verifyOtp, exchangeCodeForSession } }),
}));

const { GET } = await import('@/app/auth/confirm/route');

const call = (query: string) => GET(new NextRequest(`http://localhost:3000/auth/confirm?${query}`));

describe('/auth/confirm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    verifyOtp.mockResolvedValue({ error: null });
  });

  it('verifies an invite token hash and opens finish-registration', async () => {
    const res = await call('token_hash=abc&type=invite');
    expect(verifyOtp).toHaveBeenCalledWith({ type: 'invite', token_hash: 'abc' });
    expect(res.headers.get('location')).toBe('http://localhost:3000/auth/finish-registration');
  });

  it('keeps the next path of the invite e-mail', async () => {
    const res = await call('token_hash=abc&type=invite&next=/auth/finish-registration');
    expect(res.headers.get('location')).toBe('http://localhost:3000/auth/finish-registration');
  });

  it.each(['https://evil.example/x', '//evil.example', '/\\evil.example', '%2F%2Fevil.example'])(
    'never redirects off-site (next=%s)',
    async (next) => {
      const res = await call(`token_hash=abc&type=invite&next=${encodeURIComponent(next)}`);
      const location = new URL(res.headers.get('location')!);
      expect(location.origin).toBe('http://localhost:3000');
      expect(location.pathname).toBe('/');
    }
  );

  it('sends a failed verification to the error page', async () => {
    verifyOtp.mockResolvedValue({ error: { message: 'Token has expired or is invalid', code: 'otp_expired' } });
    const res = await call('token_hash=old&type=invite');
    expect(new URL(res.headers.get('location')!).pathname).toBe('/auth/error');
  });

  // Story 3.6.9 (#714): the error page words an expired invitation link differently from other expired links.
  it('marks an expired invitation link on the way to the error page', async () => {
    verifyOtp.mockResolvedValue({ error: { message: 'Email link is invalid or has expired', code: 'otp_expired', status: 403 } });
    const res = await call('token_hash=old&type=invite&next=/auth/finish-registration');
    const location = new URL(res.headers.get('location')!);
    expect(location.pathname).toBe('/auth/error');
    expect(location.searchParams.get('code')).toBe('otp_expired');
    expect(location.searchParams.get('flow')).toBe('invite');
  });

  it.each(['recovery', 'signup', 'email_change'])('does not mark an expired %s link as an invitation', async (type) => {
    verifyOtp.mockResolvedValue({ error: { message: 'Email link is invalid or has expired', code: 'otp_expired', status: 403 } });
    const res = await call(`token_hash=old&type=${type}`);
    const location = new URL(res.headers.get('location')!);
    expect(location.searchParams.get('code')).toBe('otp_expired');
    expect(location.searchParams.has('flow')).toBe(false);
  });

  it('sends a request without a code or token hash to the error page', async () => {
    const res = await call('type=invite');
    expect(verifyOtp).not.toHaveBeenCalled();
    expect(new URL(res.headers.get('location')!).pathname).toBe('/auth/error');
  });
});
