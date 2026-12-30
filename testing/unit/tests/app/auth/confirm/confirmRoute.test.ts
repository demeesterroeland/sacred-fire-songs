// Story 6.2.27 (#632): /auth/confirm verifies a token hash on the server and only redirects to same-site paths.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
    expect(res.headers.get('location')).toBe('/auth/finish-registration');
  });

  it('keeps the next path of the invite e-mail', async () => {
    const res = await call('token_hash=abc&type=invite&next=/auth/finish-registration');
    expect(res.headers.get('location')).toBe('/auth/finish-registration');
  });

  it.each(['https://evil.example/x', '//evil.example', '/\\evil.example', '%2F%2Fevil.example'])(
    'never redirects off-site (next=%s)',
    async (next) => {
      const res = await call(`token_hash=abc&type=invite&next=${encodeURIComponent(next)}`);
      expect(res.headers.get('location')).toBe('/');
    }
  );

  it('sends a failed verification to the error page', async () => {
    verifyOtp.mockResolvedValue({ error: { message: 'Token has expired or is invalid', code: 'otp_expired' } });
    const res = await call('token_hash=old&type=invite');
    expect(new URL(res.headers.get('location')!, 'http://localhost:3000').pathname).toBe('/auth/error');
  });

  // Story 3.6.9 (#714): the error page words an expired invitation link differently from other expired links.
  it('marks an expired invitation link on the way to the error page', async () => {
    verifyOtp.mockResolvedValue({ error: { message: 'Email link is invalid or has expired', code: 'otp_expired', status: 403 } });
    const res = await call('token_hash=old&type=invite&next=/auth/finish-registration');
    const location = new URL(res.headers.get('location')!, 'http://localhost:3000');
    expect(location.pathname).toBe('/auth/error');
    expect(location.searchParams.get('reason')).toBe('otp_expired');
    expect(location.searchParams.get('flow')).toBe('invite');
  });

  it.each(['recovery', 'signup', 'email_change'])('does not mark an expired %s link as an invitation', async (type) => {
    verifyOtp.mockResolvedValue({ error: { message: 'Email link is invalid or has expired', code: 'otp_expired', status: 403 } });
    const res = await call(`token_hash=old&type=${type}`);
    const location = new URL(res.headers.get('location')!, 'http://localhost:3000');
    expect(location.searchParams.get('reason')).toBe('otp_expired');
    expect(location.searchParams.get('flow')).not.toBe('invite');
  });

  it('sends a request without a code or token hash to the error page', async () => {
    const res = await call('type=invite');
    expect(verifyOtp).not.toHaveBeenCalled();
    expect(new URL(res.headers.get('location')!, 'http://localhost:3000').pathname).toBe('/auth/error');
  });

  // Review of #836: the request URL carries a working token_hash or code; a log must never keep it.
  describe('logs', () => {
    const SECRET = 'SECRETtokenHASH0123456789abcdef';
    const spies = () => (['debug', 'error', 'log', 'warn', 'info'] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => {}));
    const logged = (all: ReturnType<typeof spies>) => JSON.stringify(all.flatMap((s) => s.mock.calls));

    it.each([
      ['a token hash that verifies', `token_hash=${SECRET}&type=invite&next=/auth/finish-registration`],
      ['a token hash that is refused', `token_hash=${SECRET}&type=invite`],
      ['a code that is exchanged', `code=${SECRET}`],
      ['a code that is refused', `code=${SECRET}&next=/x`],
      ['a token under its old name', `token=${SECRET}&type=recovery`],
    ])('never contain the token or code of %s', async (name, query) => {
      const all = spies();
      if (/refused/.test(name)) {
        verifyOtp.mockResolvedValue({ error: { message: 'Email link is invalid or has expired', code: 'otp_expired' } });
        exchangeCodeForSession.mockResolvedValue({ error: { message: 'bad code', code: 'flow_state_expired' } });
      }
      await call(query);
      expect(logged(all)).not.toContain(SECRET);
      expect(logged(all)).not.toContain('token_hash=');
    });

    it('name the path and a known type only', async () => {
      const all = spies();
      await call(`token_hash=${SECRET}&type=invite`);
      const text = logged(all);
      expect(text).toContain('/auth/confirm');
      expect(text).toContain('type=invite');
    });

    it('never print a type that is not one of the known values', async () => {
      const all = spies();
      await call(`token_hash=${SECRET}&type=${encodeURIComponent('evil\nINJECTED line')}`);
      expect(logged(all)).not.toContain('INJECTED');
      expect(logged(all)).toContain('type=unknown');
    });
  });
});

// #715: behind a reverse proxy `request.url` is the address the server listens on, never the address of the site.
describe('/auth/confirm redirect base', () => {
  const LISTEN = 'https://0.0.0.0:3000';
  const behindProxy = (query: string, headers: Record<string, string> = {}) =>
    GET(new NextRequest(`${LISTEN}/auth/confirm?${query}`, { headers: { 'x-forwarded-host': 'songs.example.org', ...headers } }));

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    verifyOtp.mockResolvedValue({ error: { message: 'Email link is invalid or has expired', code: 'otp_expired' } });
    exchangeCodeForSession.mockResolvedValue({ error: { message: 'bad code', code: 'flow_state_expired' } });
    vi.stubEnv('SITE_URL', 'https://songs.example.org/');
  });
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    ['a refused token hash', 'token_hash=old&type=recovery'],
    ['a refused code', 'code=old'],
    ['a link without parameters', 'type=signup'],
  ])('shows our error page on SITE_URL for %s', async (_name, query) => {
    const location = new URL((await behindProxy(query)).headers.get('location')!);
    expect(location.origin).toBe('https://songs.example.org');
    expect(location.pathname).toBe('/auth/error');
  });
});

describe('/auth/confirm success redirect', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    verifyOtp.mockResolvedValue({ error: null });
    exchangeCodeForSession.mockResolvedValue({ error: null });
    vi.stubEnv('SITE_URL', 'https://songs.example.org');
  });
  afterEach(() => vi.unstubAllEnvs());

  it.each(['token_hash=abc&type=recovery', 'code=abc&next=/auth/update-password'])(
    'stays on SITE_URL whatever x-forwarded-host says (%s)',
    async (query) => {
      const res = await GET(new NextRequest(`https://0.0.0.0:3000/auth/confirm?${query}`, { headers: { 'x-forwarded-host': 'evil.example' } }));
      expect(res.headers.get('location')).toBe('https://songs.example.org/auth/update-password');
    },
  );
});

// #715: without SITE_URL the redirect is relative, so the browser stays on the address it used itself:
// right behind any reverse proxy and on localhost, never the listen address, nothing a header can steer.
describe('/auth/confirm without SITE_URL', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubEnv('SITE_URL', '');
  });
  afterEach(() => vi.unstubAllEnvs());

  const behindProxy = (query: string) =>
    GET(new NextRequest(`https://0.0.0.0:3000/auth/confirm?${query}`, { headers: { 'x-forwarded-host': 'evil.example' } }));

  it('redirects a verified link to a relative path', async () => {
    verifyOtp.mockResolvedValue({ error: null });
    const res = await behindProxy('token_hash=abc&type=recovery');
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('/auth/update-password');
  });

  it('redirects a failed link to a relative path', async () => {
    const res = await behindProxy('type=signup');
    expect(res.headers.get('location')).toBe('/auth/error?reason=missing_params');
  });
});

// #715: the auth server sends a link that no longer works back with `error_code` instead of a token or code.
describe('/auth/confirm with an error from the auth server', () => {
  const REFUSED = 'error=access_denied&error_description=Email+link+is+invalid+or+has+expired';
  const target = async (query: string) => new URL((await call(query)).headers.get('location')!, 'http://localhost:3000');

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('shows the message of a known error_code, not missing_params', async () => {
    const url = await target(`type=recovery&${REFUSED}&error_code=otp_expired`);
    expect(url.pathname).toBe('/auth/error');
    expect(url.searchParams.get('reason')).toBe('otp_expired');
    expect(verifyOtp).not.toHaveBeenCalled();
    expect(exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it.each([`${REFUSED}&error_code=made_up_code`, REFUSED, `error_code=${encodeURIComponent('<b>text</b>')}`])(
    'passes on no unknown code or text (%s)',
    async (query) => {
      const url = await target(`type=recovery&${query}`);
      expect(url.pathname).toBe('/auth/error');
      expect(url.search).toBe('');
    },
  );
});

// #845: a new member is asked for a name first; the page they came from is kept for afterwards.
describe('/auth/confirm for a sign-up link', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    verifyOtp.mockResolvedValue({ error: null });
    exchangeCodeForSession.mockResolvedValue({ error: null });
  });
  const location = async (query: string) => (await call(query)).headers.get('location');

  it.each(['code=abc', 'token_hash=abc'])('opens finish-registration first and keeps the page (%s)', async (proof) => {
    expect(await location(`type=signup&next=${encodeURIComponent('/songs/abc?v=2')}&${proof}`)).toBe(
      '/auth/finish-registration?next=%2Fsongs%2Fabc%3Fv%3D2',
    );
  });

  it('opens finish-registration without a return page', async () => {
    expect(await location('type=signup&code=abc')).toBe('/auth/finish-registration');
  });

  it.each([
    '/admin',
    '/admin/users',
    '/%61dmin/users',
    '/%2561dmin/users',
    '/songs/../admin/users',
    '/songs/%2e%2e/admin/users',
    'https://evil.example/',
    '//evil.example',
    '/%2F%2Fevil.example',
    '/auth/finish-registration',
    '/auth/continue?next=/admin',
  ])('never carries %s as the page to return to', async (next) => {
    expect(await location(`type=signup&code=abc&next=${encodeURIComponent(next)}`)).toBe('/auth/finish-registration');
  });
});

// #715/#845: a sign-up link that cannot sign this browser in leads to sign-in, not to a dead end. The address
// is often confirmed already (opened in another browser, or opened twice).
describe('/auth/confirm for a sign-up link that fails', () => {
  const NEXT = encodeURIComponent('/songs/abc');
  const target = async (query: string) => new URL((await call(query)).headers.get('location')!, 'http://localhost:3000');
  const noVerifier = { name: 'AuthPKCECodeVerifierMissingError', code: 'pkce_code_verifier_not_found', message: 'PKCE code verifier not found' };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    exchangeCodeForSession.mockResolvedValue({ error: noVerifier });
    verifyOtp.mockResolvedValue({ error: { code: 'otp_expired', message: 'expired' } });
  });

  it.each([
    ['a browser without the sign-up cookies', 'code=abc'],
    ['a link that was used or expired', 'error=access_denied&error_code=otp_expired'],
    ['a refused token hash', 'token_hash=old'],
  ])('is marked as a sign-up link and keeps the page for after sign-in: %s', async (_name, proof) => {
    const url = await target(`type=signup&next=${NEXT}&${proof}`);
    expect(url.pathname).toBe('/auth/error');
    expect(url.searchParams.get('flow')).toBe('signup');
    expect(url.searchParams.get('next')).toBe('/songs/abc');
  });

  it.each(['/admin/users', '//evil.example', 'https://evil.example/x'])('does not keep %s', async (next) => {
    const url = await target(`type=signup&code=abc&next=${encodeURIComponent(next)}`);
    expect(url.searchParams.get('flow')).toBe('signup');
    expect(url.searchParams.has('next')).toBe(false);
  });

  it('leaves other kinds of links as they were', async () => {
    const url = await target(`type=recovery&next=${NEXT}&code=abc`);
    expect(url.searchParams.has('flow')).toBe(false);
    expect(url.searchParams.has('next')).toBe(false);
  });
});

// #845: the other link kinds that are a sign-in pass the name check; password and e-mail change do not.
describe('/auth/confirm for links of existing accounts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'debug').mockImplementation(() => {});
    verifyOtp.mockResolvedValue({ error: null });
    exchangeCodeForSession.mockResolvedValue({ error: null });
  });
  const location = async (query: string) => (await call(query)).headers.get('location');
  const NEXT = encodeURIComponent('/songs/abc');

  it.each(['magiclink', 'email'])('passes the name check after a %s link', async (type) => {
    expect(await location(`token_hash=abc&type=${type}&next=${NEXT}`)).toBe('/auth/continue?next=%2Fsongs%2Fabc');
    expect(await location(`token_hash=abc&type=${type}`)).toBe('/auth/continue');
  });

  it('passes the name check after a code without a kind', async () => {
    expect(await location(`code=abc&next=${NEXT}`)).toBe('/auth/continue?next=%2Fsongs%2Fabc');
  });

  it.each([
    ['token_hash=abc&type=recovery', '/auth/update-password'],
    [`token_hash=abc&type=recovery&next=${NEXT}`, '/songs/abc'],
    ['code=abc&next=/auth/update-password', '/auth/update-password'],
    ['token_hash=abc&type=invite&next=/auth/finish-registration', '/auth/finish-registration'],
    ['token_hash=abc&type=email_change', '/'],
  ])('leaves %s as it was', async (query, expected) => {
    expect(await location(query)).toBe(expected);
  });
});

// #715: Next.js answers HEAD with the GET handler unless a route has its own. A scanner or link preview that
// only asks for headers must not use up an invitation link.
describe('/auth/confirm HEAD', () => {
  it('answers without verifying anything', async () => {
    vi.clearAllMocks();
    const route = (await import('@/app/auth/confirm/route')) as Record<string, unknown>;
    expect(typeof route.HEAD, 'the route has its own HEAD handler').toBe('function');
    const res = (route.HEAD as () => Response)();
    expect(res.status).toBe(200);
    expect(res.headers.get('location')).toBeNull();
    expect(verifyOtp).not.toHaveBeenCalled();
    expect(exchangeCodeForSession).not.toHaveBeenCalled();
  });
});
