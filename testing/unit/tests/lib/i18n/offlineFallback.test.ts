/**
 * Issue #353 – offline navigation fallback (testing/bdd/features/offline/offline.feature, @unit).
 * public/sw.js and the script of public/offline.html run in a Node vm sandbox.
 */
import { describe, it, expect } from 'vitest';
import { DICTIONARIES, SUPPORTED_LOCALES, resolveLocale } from '@/lib/i18n';
import { loadServiceWorker, offlinePageMessages, showOfflinePage } from '../../../../bdd/support/offlineHarness';

const OFFLINE_KEYS = ['offline.title', 'offline.description', 'offline.retry', 'unavailable.title', 'unavailable.description'] as const;

describe('service worker (public/sw.js)', () => {
  it('stores the offline page on install', async () => {
    const sw = loadServiceWorker();
    await sw.install();
    expect(await sw.caches.match('/offline.html')).toMatchObject({ url: '/offline.html' });
  });

  it('answers a page navigation with the offline page while offline', async () => {
    const sw = loadServiceWorker();
    await sw.install();
    sw.setOnline(false);
    const outcome = await sw.fetch('/songs/some-song');
    expect(outcome.answered).toBe(true);
    expect(outcome.response).toEqual({ url: '/offline.html', body: 'cached /offline.html' });
  });

  it.each([
    ['a page', 200],
    ['a redirect', 0],
    ['an unknown address', 404],
  ])("passes the server's answer for %s through while online", async (_label, status) => {
    const sw = loadServiceWorker();
    await sw.install();
    sw.setServer(status);
    expect((await sw.fetch('/songs/some-song')).response).toMatchObject({ from: 'server', status });
  });

  // #950: a refused navigation was a blank screen.
  it.each([403, 429, 500, 502, 503])('answers a navigation refused with %i with the stored page', async (status) => {
    const sw = loadServiceWorker();
    await sw.install();
    sw.setServer(status);
    expect((await sw.fetch('/songs/some-song')).response).toEqual({ url: '/offline.html', body: 'cached /offline.html' });
  });

  // The worker now makes the request itself, so it also has to answer when that request fails.
  it('answers with the stored page when the server cannot be reached', async () => {
    const sw = loadServiceWorker();
    await sw.install();
    sw.setServer('unreachable');
    expect((await sw.fetch('/songs/some-song')).response).toEqual({ url: '/offline.html', body: 'cached /offline.html' });
  });

  it("keeps the server's answer when the page was never stored", async () => {
    const sw = loadServiceWorker();
    sw.setServer(403);
    expect((await sw.fetch('/songs/some-song')).response).toMatchObject({ from: 'server', status: 403 });
  });

  it.each([
    ['a data request', { mode: 'cors' }],
    ['a POST navigation (form submit)', { mode: 'navigate', method: 'POST' }],
  ])('never answers %s, even offline', async (_label, init) => {
    const sw = loadServiceWorker();
    await sw.install();
    sw.setOnline(false);
    expect((await sw.fetch('/rest/v1/compositions', init)).answered).toBe(false);
  });

  it('falls back to a network error when the offline page was never stored', async () => {
    const sw = loadServiceWorker();
    sw.setOnline(false);
    expect(await sw.fetch('/songs/some-song')).toEqual({ answered: true, response: { type: 'error' } });
  });

  it('removes outdated offline caches on activate and keeps unrelated ones', async () => {
    const sw = loadServiceWorker(['sfs-offline-v0', 'other-app']);
    await sw.install();
    await sw.activate();
    const names = await sw.caches.keys();
    expect(names).not.toContain('sfs-offline-v0');
    expect(names).toContain('other-app');
    expect(names.some((n) => n.startsWith('sfs-offline-'))).toBe(true);
  });
});

describe('offline page (public/offline.html)', () => {
  it('embeds the offline texts of every interface language, equal to the app dictionaries', () => {
    const messages = offlinePageMessages();
    expect(Object.keys(messages).sort()).toEqual([...SUPPORTED_LOCALES].sort());
    for (const locale of SUPPORTED_LOCALES) {
      for (const key of OFFLINE_KEYS) {
        const expected = DICTIONARIES[locale][key];
        expect(expected, `${locale} ${key} missing from messages/${locale}.ts`).toMatch(/\S/);
        expect(messages[locale][key], `${locale} ${key}`).toBe(expected);
      }
    }
  });

  it.each([
    { stored: 'nl', cookie: null, browserLanguages: ['en-US'] },
    { stored: null, cookie: 'fr', browserLanguages: ['en-US'] },
    { stored: null, cookie: null, browserLanguages: ['pt-BR', 'en'] },
    { stored: null, cookie: null, browserLanguages: ['quz-PE'] },
    { stored: null, cookie: null, browserLanguages: ['de-DE'] },
    { stored: 'xx', cookie: null, browserLanguages: ['es-ES'] },
    { stored: null, cookie: null, browserLanguages: [] },
  ])('picks the same language as the app for %o', (visit) => {
    const expected = resolveLocale(visit);
    const page = showOfflinePage(visit);
    expect(page.lang).toBe(expected);
    expect(page.title).toBe(DICTIONARIES[expected]['offline.title']);
    expect(page.description).toBe(DICTIONARIES[expected]['offline.description']);
    expect(page.retry).toBe(DICTIONARIES[expected]['offline.retry']);
  });

  // #950: the same page stands in for a page the server refused; "You're offline" would be wrong then.
  it('says the page cannot be loaded right now when the browser is online', () => {
    const page = showOfflinePage({ stored: 'en', online: true });
    expect(page.title).toBe("This page can't be loaded right now");
    expect(page.description).toBe('The server refused or could not answer the request. Wait a little, then try again.');
    expect(page.retry).toBe('Try again');
  });

  it('does not reload by itself after a refusal, so a blocked visitor sends no new requests', () => {
    const page = showOfflinePage({ online: true });
    page.comeOnline();
    expect(page.reloads).toBe(0);
    page.pressRetry();
    expect(page.reloads).toBe(1);
  });

  it('reloads when Retry is pressed', () => {
    const page = showOfflinePage();
    page.pressRetry();
    expect(page.reloads).toBe(1);
  });

  it('reloads by itself when the connection comes back', () => {
    const page = showOfflinePage();
    page.comeOnline();
    expect(page.reloads).toBe(1);
  });
});
