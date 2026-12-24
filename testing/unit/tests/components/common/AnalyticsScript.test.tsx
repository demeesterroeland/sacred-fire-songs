// Issue #967: the optional analytics tag. Nothing without configuration; for guests only; never against Do Not Track.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

let requestHeaders: Record<string, string> = {};
vi.mock('next/headers', () => ({
  headers: async () => new Headers(requestHeaders),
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
});
