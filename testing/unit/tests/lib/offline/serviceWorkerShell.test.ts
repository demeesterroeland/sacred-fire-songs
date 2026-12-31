/**
 * The offline shell in public/sw.js (Story 4.3.5, #361): what is stored, and when it is the answer.
 * Behaviour: testing/bdd/features/offline/offline-library.feature.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { loadServiceWorker } from '../../../../bdd/support/offlineHarness';
import { LIBRARY_DB_NAME, LIBRARY_SCHEMA_VERSION, openLibrary, wipeLibrary } from '@/lib/offline/libraryStore';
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
});
