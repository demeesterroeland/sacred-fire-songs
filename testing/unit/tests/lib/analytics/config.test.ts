/**
 * Issue #967: the optional analytics script. Off unless the operator sets `ANALYTICS_SCRIPT_URL`.
 * Server environment variables, read on each request (never NEXT_PUBLIC_: the public image is built once).
 */
import { describe, expect, it } from 'vitest';
import { readAnalyticsConfig } from '@/lib/analytics/config';

describe('readAnalyticsConfig', () => {
  it.each([
    ['nothing is set', {}],
    ['the script URL is empty', { ANALYTICS_SCRIPT_URL: '' }],
    ['the script URL is only blanks', { ANALYTICS_SCRIPT_URL: '   ', ANALYTICS_SITE_ID: 'abc' }],
    ['only the site id is set', { ANALYTICS_SITE_ID: 'abc' }],
  ])('is off when %s', (_label, env) => {
    expect(readAnalyticsConfig(env)).toBeNull();
  });

  it.each([
    ['a script scheme', 'javascript:alert(1)'],
    ['a data URL', 'data:text/javascript,alert(1)'],
    ['a protocol-relative URL', '//analytics.example.org/script.js'],
    ['an ftp URL', 'ftp://analytics.example.org/script.js'],
    ['a URL with credentials', 'https://user:pass@analytics.example.org/script.js'],
    ['a URL with only a user name', 'https://user@analytics.example.org/script.js'],
    ['a URL with only a password', 'https://:pass@analytics.example.org/script.js'],
    ['a path that a browser reads as another host (backslash)', '/\\evil.example.org/script.js'],
    ['a path with a tab', '/stats/\tscript.js'],
    ['not a URL', 'analytics'],
    ['a URL with a quote', 'https://analytics.example.org/"onload=1'],
  ])('is off (fails closed) for %s', (_label, url) => {
    expect(readAnalyticsConfig({ ANALYTICS_SCRIPT_URL: url, ANALYTICS_SITE_ID: 'abc' })).toBeNull();
  });

  it('reads an https script URL, the site id, and defaults the attribute to data-website-id', () => {
    expect(
      readAnalyticsConfig({ ANALYTICS_SCRIPT_URL: ' https://analytics.example.org/script.js ', ANALYTICS_SITE_ID: ' abc-123 ' }),
    ).toEqual({ scriptUrl: 'https://analytics.example.org/script.js', siteAttribute: 'data-website-id', siteValue: 'abc-123' });
  });

  it('accepts a script on the same origin (a root-relative path)', () => {
    expect(readAnalyticsConfig({ ANALYTICS_SCRIPT_URL: '/stats/script.js' })?.scriptUrl).toBe('/stats/script.js');
  });

  it('works without a site id (some tools need none): no attribute value', () => {
    expect(readAnalyticsConfig({ ANALYTICS_SCRIPT_URL: 'https://analytics.example.org/s.js' })).toEqual({
      scriptUrl: 'https://analytics.example.org/s.js',
      siteAttribute: 'data-website-id',
      siteValue: null,
    });
  });

  it('takes another data attribute, so a tool that wants its collect endpoint (data-goatcounter) works', () => {
    expect(
      readAnalyticsConfig({
        ANALYTICS_SCRIPT_URL: 'https://analytics.example.org/count.js',
        ANALYTICS_SITE_ATTR: 'data-goatcounter',
        ANALYTICS_SITE_ID: 'https://analytics.example.org/count',
      }),
    ).toMatchObject({ siteAttribute: 'data-goatcounter', siteValue: 'https://analytics.example.org/count' });
  });

  it.each(['onload', 'src', 'data-', 'DATA-X', 'data-x y', 'data-x"', 'data-x=1', 'data-défer'])(
    'is off for the attribute name %s, which could change the tag itself',
    (attr) => {
      expect(
        readAnalyticsConfig({ ANALYTICS_SCRIPT_URL: 'https://analytics.example.org/s.js', ANALYTICS_SITE_ATTR: attr, ANALYTICS_SITE_ID: 'x' }),
      ).toBeNull();
    },
  );

  it('replaces control characters in the site id with spaces', () => {
    const config = readAnalyticsConfig({ ANALYTICS_SCRIPT_URL: 'https://analytics.example.org/s.js', ANALYTICS_SITE_ID: 'a\nb' });
    expect(config?.siteValue).toBe('a b');
  });

  it.each(['', '   ', '\n\t '])('has no site value for a site id of only blanks or control characters (%j)', (id) => {
    expect(readAnalyticsConfig({ ANALYTICS_SCRIPT_URL: 'https://analytics.example.org/s.js', ANALYTICS_SITE_ID: id })?.siteValue).toBeNull();
  });

  it('accepts a site id of 300 characters and is off (fails closed) for a longer one, instead of cutting it', () => {
    const env = { ANALYTICS_SCRIPT_URL: 'https://analytics.example.org/s.js' };
    expect(readAnalyticsConfig({ ...env, ANALYTICS_SITE_ID: 'x'.repeat(300) })?.siteValue).toBe('x'.repeat(300));
    expect(readAnalyticsConfig({ ...env, ANALYTICS_SITE_ID: 'x'.repeat(301) })).toBeNull();
  });
});
