// #715: /auth/callback redirects on the site base, success and error, never on the listen address or a header.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const exchangeCodeForSession = vi.fn();

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({ auth: { exchangeCodeForSession } }),
}));

const route = await import('@/app/auth/callback/route');
const { GET } = route;

const call = (query: string, headers: Record<string, string> = { 'x-forwarded-host': 'evil.example' }) =>
  GET(new Request(`https://0.0.0.0:3000/auth/callback?${query}`, { headers }));

const refused = { error: { message: 'bad code', code: 'flow_state_expired' } };

describe('/auth/callback redirect base', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    exchangeCodeForSession.mockResolvedValue({ error: null });
  });
  afterEach(() => vi.unstubAllEnvs());

  describe('with SITE_URL', () => {
    beforeEach(() => {
      vi.stubEnv('SITE_URL', 'https://songs.example.org');
    });

    it('redirects a verified link to SITE_URL', async () => {
      const res = await call('code=abc&next=/auth/update-password');
      expect(res.headers.get('location')).toBe('https://songs.example.org/auth/update-password');
    });

    it('shows our error page on SITE_URL', async () => {
      exchangeCodeForSession.mockResolvedValue(refused);
      const location = new URL((await call('code=abc')).headers.get('location')!);
      expect(location.origin).toBe('https://songs.example.org');
      expect(location.pathname).toBe('/auth/error');
    });
  });

  describe('without SITE_URL', () => {
    beforeEach(() => {
      vi.stubEnv('SITE_URL', '');
    });

    it('redirects a verified link to a relative path', async () => {
      const res = await call('code=abc&next=/auth/update-password');
      expect(res.headers.get('location')).toBe('/auth/update-password');
    });

    it('redirects a link without a code to a relative error page', async () => {
      expect((await call('')).headers.get('location')).toBe('/auth/error');
    });
  });

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', '/%2F%2Fevil.example', '/.//evil.example'])(
    'never redirects off-site (next=%s)',
    async (next) => {
      vi.stubEnv('SITE_URL', '');
      const location = (await call(`code=abc&next=${encodeURIComponent(next)}`)).headers.get('location')!;
      expect(new URL(location, 'https://songs.example.org').origin).toBe('https://songs.example.org');
    },
  );
});

describe('/auth/callback with an error from the auth server', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('SITE_URL', '');
  });
  afterEach(() => vi.unstubAllEnvs());

  it('shows the message of a known error_code', async () => {
    const res = await call('error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid');
    expect(res.headers.get('location')).toBe('/auth/error?reason=otp_expired');
    expect(exchangeCodeForSession).not.toHaveBeenCalled();
  });

  it('passes on no unknown code or text', async () => {
    const res = await call('error=access_denied&error_code=made_up_code&error_description=Some+text');
    expect(res.headers.get('location')).toBe('/auth/error');
  });
});

// #845: a magic link is a sign-in too (and creates the account of a new address).
describe('/auth/callback after a magic link', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('SITE_URL', '');
    exchangeCodeForSession.mockResolvedValue({ error: null });
  });
  afterEach(() => vi.unstubAllEnvs());

  const location = async (query: string) => (await call(query)).headers.get('location');

  it('passes the name check with the page to return to', async () => {
    expect(await location(`code=abc&next=${encodeURIComponent('/songs/abc')}`)).toBe('/auth/continue?next=%2Fsongs%2Fabc');
    expect(await location('code=abc')).toBe('/auth/continue');
  });

  it.each(['/auth/update-password', '/auth/finish-registration'])('goes straight to %s', async (next) => {
    expect(await location(`code=abc&next=${next}`)).toBe(next);
  });
});

// #715 review: without its own HEAD handler Next.js runs GET for HEAD, which would use up the code.
describe('/auth/callback asked for headers only', () => {
  it('answers without exchanging the code', async () => {
    const head = (route as Record<string, unknown>).HEAD as undefined | (() => Response);
    expect(typeof head, 'the route has its own HEAD handler').toBe('function');
    exchangeCodeForSession.mockClear();
    expect(head!().status).toBe(200);
    expect(exchangeCodeForSession).not.toHaveBeenCalled();
  });
});
