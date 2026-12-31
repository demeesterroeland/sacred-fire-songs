/**
 * The offline shell in public/sw.js (Story 4.3.5, #361): what is stored, and when it is the answer.
 * Behaviour: testing/bdd/features/offline/offline-library.feature.
 */
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadServiceWorker } from '../../../../bdd/support/offlineHarness';
import { LIBRARY_DB_NAME, LIBRARY_SCHEMA_VERSION, META_KEY, openLibrary, wipeLibrary } from '@/lib/offline/libraryStore';
import { createOldLibrary, installFreshIndexedDb } from '../../../../bdd/support/offlineLibraryHarness';
import { FULL_BATCH, USER_A } from '../../../../support/offlineLibraryFixture';
import { SHELL_FILES } from '../../../../support/offlineShellFixture';

beforeEach(() => {
  installFreshIndexedDb();
});

/** A device on which the worker of this build is installed. */
async function installed(build = 'b1', files: Record<string, string> = SHELL_FILES) {
  const sw = loadServiceWorker([], { build });
  sw.serve(files);
  await sw.install();
  return sw;
}

async function storeLibrary() {
  const library = await openLibrary(USER_A);
  await library.writeBatch({ ...FULL_BATCH, syncedAt: '2026-12-30T12:00:00Z' });
  library.close();
}

const SHELL = SHELL_FILES['/offline-shell'];
const OFFLINE_PAGE = 'cached /offline.html';

const stored = (sw: Awaited<ReturnType<typeof installed>>, cache: string) => [...(sw.caches.stores.get(cache)?.keys() ?? [])].sort();

describe('storing the shell on install', () => {
  it('stores the shell with every file it needs in a cache named with the build id', async () => {
    const sw = await installed();
    expect(await sw.caches.keys()).toEqual(['sfs-offline-b1']);
    expect(stored(sw, 'sfs-offline-b1')).toEqual([
      '/_next/static/chunks/lazy.js',
      '/_next/static/chunks/main.js',
      '/_next/static/chunks/style.css',
      '/_next/static/media/font.woff2',
      '/offline-shell',
      '/offline.html',
    ]);
  });

  it("asks for the shell without the visitor's cookies", async () => {
    const sw = await installed();
    expect(sw.requests.find((r) => r.url === '/offline-shell')?.credentials).toBe('omit');
  });

  it('stores no shell when one of its files is missing, and still the offline page', async () => {
    const files = { ...SHELL_FILES };
    delete files['/_next/static/chunks/main.js'];
    const sw = await installed('b1', files);
    expect(stored(sw, 'sfs-offline-b1')).toContain('/offline.html');
    expect(stored(sw, 'sfs-offline-b1')).not.toContain('/offline-shell');
  });

  it('stores only the offline page without a build id (development)', async () => {
    const sw = await installed('');
    expect(stored(sw, 'sfs-offline-dev')).toEqual(['/offline.html']);
  });
});

describe('a navigation while offline', () => {
  it.each(['/', '/songs', '/songs/abc?version=2', '/library/playlists', '/library/playlists/abc'])(
    'answers %s with the shell when a library is stored',
    async (url) => {
      const sw = await installed();
      await storeLibrary();
      expect(sw.describeResponse(await sw.request(url, { online: false, mode: 'navigate' }))).toBe(SHELL);
    }
  );

  it('answers with the offline page without a library: never stored, not complete, wiped or of another version', async () => {
    const sw = await installed();
    const answer = async () => sw.describeResponse(await sw.request('/songs', { online: false, mode: 'navigate' }));
    expect(await answer()).toBe(OFFLINE_PAGE);
    expect(await indexedDB.databases()).toEqual([]);

    const library = await openLibrary(USER_A);
    await library.writeBatch({ songs: FULL_BATCH.songs });
    expect(await answer()).toBe(OFFLINE_PAGE);
    library.close();

    await storeLibrary();
    await wipeLibrary();
    expect(await answer()).toBe(OFFLINE_PAGE);

    installFreshIndexedDb();
    await createOldLibrary(LIBRARY_DB_NAME, LIBRARY_SCHEMA_VERSION - 1, USER_A);
    expect(await answer()).toBe(OFFLINE_PAGE);
  });

  it('does not hold up a wipe or an upgrade of the library', async () => {
    const sw = await installed();
    await storeLibrary();
    await sw.request('/songs', { online: false, mode: 'navigate' });
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase(LIBRARY_DB_NAME);
      request.onsuccess = () => resolve();
      request.onblocked = () => reject(new Error('the service worker keeps the library open'));
    });
  });

  it.each(['/auth/login', '/admin/users', '/api/health', '/supabase-api/auth/v1/verify'])(
    'answers %s with the offline page: the shell has nothing for it',
    async (url) => {
      const sw = await installed();
      await storeLibrary();
      expect(sw.describeResponse(await sw.request(url, { online: false, mode: 'navigate' }))).toBe(OFFLINE_PAGE);
    }
  );
});

describe('the files of the shell', () => {
  it('come from the cache while offline', async () => {
    const sw = await installed();
    const chunk = await sw.request('/_next/static/chunks/main.js', { online: false });
    expect(sw.describeResponse(chunk)).toBe(SHELL_FILES['/_next/static/chunks/main.js']);
    expect((await sw.request('/supabase-api/rest/v1/compositions', { online: false })).answered).toBe(false);
  });

  it('come from the cache for a page that got the shell, also online, and only for that page', async () => {
    const sw = await installed();
    await storeLibrary();
    await sw.fetch('/songs', { resultingClientId: 'normal-page' });
    await sw.passTime(5000); // The limit passes long after the answer.
    sw.setServer('unreachable');
    await sw.fetch('/songs', { resultingClientId: 'shell-page' });
    const chunk = (clientId: string) => sw.fetch('/_next/static/chunks/main.js', { mode: 'no-cors', clientId });
    expect(sw.describeResponse(await chunk('shell-page'))).toBe(SHELL_FILES['/_next/static/chunks/main.js']);
    expect((await chunk('normal-page')).answered).toBe(false);
  });

  it('still come from the cache when the page opened offline and the device is connected again', async () => {
    const sw = await installed();
    await storeLibrary();
    sw.setOnline(false);
    await sw.fetch('/songs', { resultingClientId: 'shell-page' });
    sw.setOnline(true);
    sw.setServer('unreachable');
    const chunk = await sw.fetch('/_next/static/chunks/main.js', { mode: 'no-cors', clientId: 'shell-page' });
    expect(sw.describeResponse(chunk)).toBe(SHELL_FILES['/_next/static/chunks/main.js']);
  });

  it('gives the shell an empty stylesheet for one from another server, which could keep the page blank', async () => {
    const sw = await installed();
    await storeLibrary();
    sw.setServer('unreachable');
    await sw.fetch('/songs', { resultingClientId: 'shell-page' });
    const css = { mode: 'no-cors', destination: 'style' };
    const forShell = await sw.fetch('https://fonts.example.org/css2', { ...css, clientId: 'shell-page' });
    expect(forShell).toMatchObject({ answered: true, response: { body: '' } });
    expect((await sw.fetch('https://fonts.example.org/css2', { ...css, clientId: 'normal-page' })).answered).toBe(false);
  });
});

describe('a navigation while online', () => {
  it.each([403, 429, 500, 503, 'unreachable' as const])('gets the shell when the server gives %s', async (server) => {
    const sw = await installed();
    await storeLibrary();
    sw.setServer(server);
    expect(sw.describeResponse(await sw.fetch('/songs'))).toBe(SHELL);
  });

  it.each([200, 404, 0])("gets the server's own answer for status %i", async (status) => {
    const sw = await installed();
    await storeLibrary();
    sw.setServer(status);
    expect(sw.describeResponse(await sw.fetch('/songs/unknown'))).toBe(`server ${status}`);
  });

  it('gets the shell when the server has not answered after 5 seconds, not earlier', async () => {
    const sw = await installed();
    await storeLibrary();
    sw.setServer('silent');
    let answer: string | undefined;
    void sw.fetch('/songs').then((outcome) => (answer = sw.describeResponse(outcome)));
    await sw.passTime(4999);
    expect(answer).toBeUndefined();
    await sw.passTime(1);
    expect(answer).toBe(SHELL);
  });

  it.each([
    ['no library is stored', false, '/songs'],
    ['the shell has nothing for the page', true, '/auth/login'],
  ])('keeps waiting for the server when %s', async (_why, library, url) => {
    const sw = await installed();
    if (library) await storeLibrary();
    sw.setServer('silent');
    let answered = false;
    void sw.fetch(url).then(() => (answered = true));
    await sw.passTime(60_000);
    expect(answered).toBe(false);
  });
});

describe('the server is back after a silence', () => {
  // The browser lets a request wait for an unfinished one for the same address (up to 20 s in Chromium), so without
  // this the visitor kept getting the stored library while the server was fine again.
  it('never waits for the request that was given up, as long as that one is open', async () => {
    const sw = await installed();
    await storeLibrary();
    sw.setServer('silent');
    void sw.fetch('/songs');
    await sw.passTime(5000);
    sw.setServer(200);
    const cacheModes = () => sw.requests.filter((r) => r.url === '/songs').map((r) => r.cache);
    expect(sw.describeResponse(await sw.fetch('/songs'))).toBe('server 200');
    expect(cacheModes()).toEqual([undefined, 'no-store']);
    await sw.fetch('/songs');
    expect(cacheModes()).toEqual([undefined, 'no-store', 'no-store']);
  });
});

describe('a new build', () => {
  it('deletes the caches of older builds and keeps those of others', async () => {
    const old = await installed('b1');
    await old.caches.open('sfs-shell-older');
    await old.caches.open('other-app');
    const next = loadServiceWorker([], { build: 'b2', device: old });
    next.serve(SHELL_FILES);
    await next.install();
    await next.activate();
    expect((await next.caches.keys()).sort()).toEqual(['other-app', 'sfs-offline-b2']);
    expect(stored(next, 'sfs-offline-b2')).toContain('/offline-shell');
  });

  it('does not replace a stored shell when it cannot store its own', async () => {
    const old = await installed('b1');
    const next = loadServiceWorker([], { build: 'b2', device: old });
    next.setServer(503);
    await expect(next.install()).rejects.toThrow('offline shell');
    expect(stored(old, 'sfs-offline-b1')).toContain('/offline-shell');
  });

  it('leaves no half-filled cache behind when it cannot store its own shell', async () => {
    const old = await installed('b1');
    const next = loadServiceWorker([], { build: 'b2', device: old });
    const files = { ...SHELL_FILES };
    delete files['/_next/static/chunks/main.js'];
    next.serve(files);
    await expect(next.install()).rejects.toThrow('offline shell');
    expect(await next.caches.keys()).toEqual(['sfs-offline-b1']);
  });

  it('stores a missing shell after a page has loaded normally', async () => {
    const sw = await installed('b1', {});
    expect(stored(sw, 'sfs-offline-b1')).not.toContain('/offline-shell');
    sw.serve(SHELL_FILES);
    await sw.fetch('/songs');
    await sw.passTime(0);
    expect(stored(sw, 'sfs-offline-b1')).toContain('/offline-shell');
  });
});

describe('agreement with the library store', () => {
  it('uses the same names and schema version as lib/offline/libraryStore.ts', () => {
    const source = readFileSync('public/sw.js', 'utf8');
    expect(source).toContain(`const LIBRARY_DB = '${LIBRARY_DB_NAME}';`);
    expect(source).toContain(`const LIBRARY_SCHEMA_VERSION = ${LIBRARY_SCHEMA_VERSION};`);
    expect(source).toContain(`const LIBRARY_META_KEY = '${META_KEY}';`);
  });
});

describe('a page that reports a silent server', () => {
  const report = (url: string) => ({ type: 'server-silent', url: `http://localhost${url}` });

  it('may open the address again and then gets the shell at once', async () => {
    const sw = await installed();
    await storeLibrary();
    sw.setServer('silent');
    expect(await sw.message(report('/songs/abc'))).toBe(true);
    expect(sw.describeResponse(await sw.fetch('/songs/abc'))).toBe(SHELL);
  });

  it('gets the shell at once for a link to a place on the page, with or without that place in the request', async () => {
    const sw = await installed();
    await storeLibrary();
    sw.setServer('silent');
    for (const requested of ['/songs/abc', '/songs/abc#chorus']) {
      await sw.message(report('/songs/abc#chorus'));
      let answer: string | undefined;
      void sw.fetch(requested).then((outcome) => (answer = sw.describeResponse(outcome)));
      await sw.passTime(0);
      expect(answer).toBe(SHELL);
    }
  });

  it('is told to keep waiting when there is nothing to show', async () => {
    const sw = await installed();
    expect(await sw.message(report('/songs/abc'))).toBe(false);
    await storeLibrary();
    expect(await sw.message(report('/auth/login'))).toBe(false);
  });

  it('changes nothing for other addresses, a second visit or a later one', async () => {
    const sw = await installed();
    await storeLibrary();
    await sw.message(report('/songs/abc'));
    expect(sw.describeResponse(await sw.fetch('/songs/other'))).toBe('server 200');
    await sw.fetch('/songs/abc');
    expect(sw.describeResponse(await sw.fetch('/songs/abc'))).toBe('server 200');
    await sw.message(report('/songs/abc'));
    await sw.passTime(10_001);
    expect(sw.describeResponse(await sw.fetch('/songs/abc'))).toBe('server 200');
  });
});
