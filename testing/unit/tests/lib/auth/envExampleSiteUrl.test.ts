/**
 * #715 review: README setup is `cp .env.example .env.local`. With the copied file, the redirect after an e-mail
 * link and the links in the app's own e-mails must stay on the address the developer opened.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveSiteOrigin } from '@/lib/admin/siteOrigin';
import { siteRedirect } from '@/lib/auth/siteRedirect';

const copiedSiteUrl = () =>
  /^SITE_URL=(.*)$/m.exec(readFileSync(join(process.cwd(), '.env.example'), 'utf8'))?.[1] ?? '';

afterEach(() => vi.unstubAllEnvs());

describe('.env.example copied for local development', () => {
  it('keeps the redirect after an e-mail link on the address in use', () => {
    vi.stubEnv('SITE_URL', copiedSiteUrl());
    expect(siteRedirect('/songs/abc').headers.get('location')).toBe('/songs/abc');
  });

  it('puts the local address in invitation links', () => {
    const headers = new Headers({ host: 'localhost:3000' });
    expect(resolveSiteOrigin({ siteUrl: copiedSiteUrl(), nodeEnv: 'development', headers })).toBe('http://localhost:3000');
  });
});
