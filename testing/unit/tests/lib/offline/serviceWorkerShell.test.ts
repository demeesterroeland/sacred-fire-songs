/**
 * The offline shell in public/sw.js (Story 4.3.5, #361): what is stored, and when it is the answer.
 * Behaviour: testing/bdd/features/offline/offline-library.feature.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { loadServiceWorker } from '../../../../bdd/support/offlineHarness';
import { installFreshIndexedDb } from '../../../../bdd/support/offlineLibraryHarness';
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
