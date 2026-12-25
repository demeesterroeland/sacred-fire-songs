/**
 * Issue #967: what the optional analytics script must NOT change.
 * - public/sw.js answers page navigations only, so the analytics script and its collect request always go to the
 *   network and are never cached; an unreachable analytics host cannot break the offline page.
 * - The app sets no Content-Security-Policy of its own, so there is nothing to extend for the analytics host. If a CSP
 *   is ever added, it must add the analytics origin to script-src and connect-src only when analytics is configured
 *   (and this test then has to be replaced by one for that).
 * These pass on their own: they pin existing behaviour so a later change cannot break it unnoticed.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { loadServiceWorker } from '../../../../bdd/support/offlineHarness';

const ANALYTICS_SCRIPT = 'https://analytics.example.org/script.js';
const ANALYTICS_COLLECT = 'https://analytics.example.org/api/send';

describe('service worker and the analytics script', () => {
  it.each([
    ['the analytics script', ANALYTICS_SCRIPT, { mode: 'no-cors' }],
    ['the analytics script from the same origin', '/stats/script.js', { mode: 'no-cors' }],
    ['a collect request (GET beacon)', `${ANALYTICS_COLLECT}?p=%2Fsongs`, { mode: 'no-cors' }],
    ['a collect request (POST beacon)', ANALYTICS_COLLECT, { mode: 'cors', method: 'POST' }],
  ])('leaves %s to the browser: no answer, no cache entry', async (_label, url, init) => {
    const sw = loadServiceWorker();
    await sw.install();
    const before = JSON.stringify([...sw.caches.stores.entries()].map(([k, v]) => [k, [...v.keys()]]));

    expect((await sw.fetch(url, init)).answered).toBe(false);
    sw.setOnline(false);
    expect((await sw.fetch(url, init)).answered).toBe(false);

    expect(JSON.stringify([...sw.caches.stores.entries()].map(([k, v]) => [k, [...v.keys()]]))).toBe(before);
  });

  it('still shows the offline page for a page navigation when the analytics host cannot be reached', async () => {
    const sw = loadServiceWorker();
    await sw.install();
    sw.setOnline(false);
    expect((await sw.fetch(ANALYTICS_SCRIPT, { mode: 'no-cors' })).answered).toBe(false);
    expect((await sw.fetch('/songs/some-song')).response).toEqual({ url: '/offline.html', body: 'cached /offline.html' });
  });

  it('keeps answering page navigations while online and the server cannot be reached; the script request stays unanswered', async () => {
    const sw = loadServiceWorker();
    await sw.install();
    sw.setServer('unreachable');
    expect((await sw.fetch(ANALYTICS_SCRIPT, { mode: 'no-cors' })).answered).toBe(false);
    expect((await sw.fetch(ANALYTICS_COLLECT, { mode: 'cors', method: 'POST' })).answered).toBe(false);
    expect((await sw.fetch('/songs/some-song')).response).toEqual({ url: '/offline.html', body: 'cached /offline.html' });
  });
});

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) sourceFiles(full, out);
    else if (/\.(ts|tsx|js|jsx|mjs|cjs|html)$/.test(name)) out.push(full);
  }
  return out;
}

describe('Content-Security-Policy', () => {
  it('is not set by the app, so enabling analytics changes no CSP', () => {
    const files = ['app', 'lib', 'components', 'public'].flatMap((d) => sourceFiles(d)).concat(['proxy.ts', 'next.config.ts']);
    const offenders = files.filter((f) => /content-security-policy/i.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
    expect(readFileSync('next.config.ts', 'utf8')).not.toMatch(/\bheaders\s*\(/);
  });
});
