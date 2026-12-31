// Issue #967: the optional analytics tag. Nothing without configuration; for guests only; never against Do Not Track.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

// What the proxy and the browser send: the proxy sets the path (+ query) of the page in x-sfs-return-path.
let requestHeaders: Record<string, string> = {};
let returnPath: string | null = '/songs';
vi.mock('next/headers', () => ({
  headers: async () => new Headers({ ...(returnPath === null ? {} : { 'x-sfs-return-path': returnPath }), ...requestHeaders }),
}));

import AnalyticsScript from '@/components/common/AnalyticsScript';

const CONFIGURED = {
  ANALYTICS_SCRIPT_URL: 'https://analytics.example.org/script.js',
  ANALYTICS_SITE_ID: 'site-123',
};

async function html(props: { signedIn: boolean } = { signedIn: false }): Promise<string> {
  return renderToStaticMarkup(await AnalyticsScript(props));
}

function configure(env: Record<string, string>) {
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
}

afterEach(() => {
  vi.unstubAllEnvs();
  requestHeaders = {};
  returnPath = '/songs';
});

describe('<AnalyticsScript />', () => {
  it('renders nothing when analytics is not configured', async () => {
    expect(await html()).toBe('');
  });

  it('renders nothing when the script URL is empty, whatever else is set', async () => {
    configure({ ANALYTICS_SCRIPT_URL: '', ANALYTICS_SITE_ID: 'site-123' });
    expect(await html()).toBe('');
  });

  it('renders exactly one deferred script from the configured host, with the site id', async () => {
    configure(CONFIGURED);
    const markup = await html();
    expect(markup.match(/<script/g)).toHaveLength(1);
    expect(markup).toContain('src="https://analytics.example.org/script.js"');
    expect(markup).toContain('defer=""');
    expect(markup).toContain('data-website-id="site-123"');
  });

  it('uses the configured attribute name (data-goatcounter takes the collect endpoint)', async () => {
    configure({
      ANALYTICS_SCRIPT_URL: 'https://analytics.example.org/count.js',
      ANALYTICS_SITE_ATTR: 'data-goatcounter',
      ANALYTICS_SITE_ID: 'https://analytics.example.org/count',
    });
    const markup = await html();
    expect(markup).toContain('data-goatcounter="https://analytics.example.org/count"');
    expect(markup).not.toContain('data-website-id');
  });

  it('adds nothing that stores data in the browser: no inline code, no cookie or storage setting', async () => {
    configure(CONFIGURED);
    const markup = await html();
    expect(markup).not.toMatch(/<script[^>]*>[^<]+<\/script>/); // no inline body
    expect(markup).not.toMatch(/cookie|storage/i);
  });

  it('keeps query strings and fragments out of the recorded URL', async () => {
    configure(CONFIGURED);
    const markup = await html();
    expect(markup).toContain('data-exclude-search="true"');
    expect(markup).toContain('data-exclude-hash="true"');
  });

  it('asks the tool to respect Do Not Track as well', async () => {
    configure(CONFIGURED);
    expect(await html()).toContain('data-do-not-track="true"');
  });

  it('renders nothing for a signed-in visitor, so members and admins are not counted', async () => {
    configure(CONFIGURED);
    expect(await html({ signedIn: true })).toBe('');
  });

  it.each([
    ['Do Not Track', { dnt: '1' }],
    ['Global Privacy Control', { 'sec-gpc': '1' }],
  ])('renders nothing when the browser sends %s', async (_label, headers) => {
    configure(CONFIGURED);
    requestHeaders = headers;
    expect(await html()).toBe('');
  });

  it('still renders when Do Not Track is explicitly off', async () => {
    configure(CONFIGURED);
    requestHeaders = { dnt: '0' };
    expect(await html()).toContain('src="https://analytics.example.org/script.js"');
  });

  it('escapes a hostile site id instead of breaking out of the attribute', async () => {
    configure({ ...CONFIGURED, ANALYTICS_SITE_ID: '"><img src=x onerror=alert(1)>' });
    const markup = await html();
    expect(markup).not.toContain('<img');
    expect(markup.match(/<script/g)).toHaveLength(1);
  });

  // #967 review: the script must never be loaded on a sign-in page. A member who signs in there and moves on with a
  // soft navigation (router.push) would otherwise keep a script that counts /admin, /account and /library.
  it.each([
    '/auth/login',
    '/auth/login?next=%2Fadmin',
    '/auth/forgot-password?email=member%40example.org',
    '/auth/sign-up-success?email=member%40example.org',
    '/auth',
    '/admin',
    '/admin/users/abc',
    '/admin?x=1',
  ])('renders nothing on %s, also for a guest', async (path) => {
    configure(CONFIGURED);
    returnPath = path;
    expect(await html()).toBe('');
  });

  it.each(['/songs', '/songs/abc?version=2', '/', '/authors', '/administration', '/songs?next=/auth/login'])(
    'still renders on the public page %s',
    async (path) => {
      configure(CONFIGURED);
      returnPath = path;
      expect(await html()).toContain('src="https://analytics.example.org/script.js"');
    },
  );

  it('renders nothing when the path is unknown (the proxy did not run): fails to off', async () => {
    configure(CONFIGURED);
    returnPath = null;
    expect(await html()).toBe('');
  });

  // #967 review: a temporary auth error must not turn a signed-in person into a counted guest.
  it('renders nothing while the browser sends a session cookie, whatever the layout knows', async () => {
    configure(CONFIGURED);
    requestHeaders = { cookie: 'theme=dark; sb-auth-token=base64-abc' };
    expect(await html()).toBe('');
  });

  it('renders nothing for a chunked session cookie too', async () => {
    configure(CONFIGURED);
    requestHeaders = { cookie: 'sb-auth-token.0=abc; sb-auth-token.1=def' };
    expect(await html()).toBe('');
  });

  it('renders for a guest whose cookies are unrelated', async () => {
    configure(CONFIGURED);
    requestHeaders = { cookie: 'sacred-fire-songs-locale=nl; theme=dark' };
    expect(await html()).toContain('src="https://analytics.example.org/script.js"');
  });

  it('leaves out the site attribute without a site id', async () => {
    configure({ ANALYTICS_SCRIPT_URL: CONFIGURED.ANALYTICS_SCRIPT_URL });
    expect(await html()).not.toContain('data-website-id');
  });

  it.each(['   ', '\n\t'])('leaves out the site attribute for a site id of only blanks (%j)', async (id) => {
    configure({ ...CONFIGURED, ANALYTICS_SITE_ID: id });
    expect(await html()).not.toContain('data-website-id');
  });

  it.each(['data-exclude-search', 'data-exclude-hash', 'data-do-not-track'])(
    'cannot be told to switch off %s through ANALYTICS_SITE_ATTR',
    async (attr) => {
      configure({ ...CONFIGURED, ANALYTICS_SITE_ATTR: attr, ANALYTICS_SITE_ID: 'false' });
      const markup = await html();
      expect(markup).toContain(`${attr}="true"`);
      expect(markup).not.toContain('"false"');
    },
  );
});

describe('the offline shell', () => {
  it('never holds the tag: the page is stored once and shown to signed-in visitors too (#361)', async () => {
    configure(CONFIGURED);
    returnPath = '/offline-shell';
    expect(await html()).toBe('');
  });
});
