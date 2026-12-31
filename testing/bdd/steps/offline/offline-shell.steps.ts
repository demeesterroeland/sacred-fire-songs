/**
 * Steps of Story 4.3.5 (#361), the service worker with the offline shell, in
 * testing/bdd/features/offline/offline-library.feature. public/sw.js runs in a Node vm sandbox; the Before hook of
 * offline-library.steps.ts gives every scenario an empty IndexedDB.
 */
import { Given, Then, When } from '@cucumber/cucumber';
import type { World } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { mock } from 'node:test';
import { openLibrary } from '@/lib/offline/libraryStore';
import { SERVER_LIMIT_MS, watchNavigation } from '@/lib/offline/silentServer';
import { loadServiceWorker, type ServiceWorkerHarness } from '../../support/offlineHarness';
import { FULL_BATCH, USER_A } from '../../../support/offlineLibraryFixture';
import { SHELL_FILES } from '../../../support/offlineShellFixture';

type ShellWorld = World & { sw: ServiceWorkerHarness; answer?: string; assets?: boolean[]; opened?: string };

const SHELL = '/offline-shell';

async function installWorker(build: string, device?: ServiceWorkerHarness) {
  const sw = loadServiceWorker([], { build, device });
  sw.serve(SHELL_FILES);
  await sw.install();
  return sw;
}

When('the service worker of a build installs', async function (this: ShellWorld) {
  this.sw = await installWorker('b1');
});

Then(
  'it stores the offline shell page and the static chunks it needs in a cache named with the build id',
  function (this: ShellWorld) {
    const stored = [...(this.sw.caches.stores.get('sfs-offline-b1')?.keys() ?? [])];
    for (const file of Object.keys(SHELL_FILES)) assert.ok(stored.includes(file), `${file} is not stored`);
  }
);

Then("it asked for the shell without the visitor's cookies", function (this: ShellWorld) {
  assert.deepEqual(this.sw.requests.filter((r) => r.url === SHELL).map((r) => r.credentials), ['omit']);
});

async function storeLibrary() {
  const library = await openLibrary(USER_A);
  await library.writeBatch({ ...FULL_BATCH, syncedAt: '2026-12-30T12:00:00Z' });
  library.close();
}

/** Starts a navigation; the answer lands in `answer`, which stays undefined while the browser is waiting. */
function navigate(w: ShellWorld, url: string) {
  w.answer = undefined;
  return w.sw.fetch(url).then((outcome) => void (w.answer = w.sw.describeResponse(outcome)));
}

Given(/^the shell is cached, my library is stored and the device is (online|offline)$/, async function (this: ShellWorld, state: string) {
  this.sw = await installWorker('b1');
  await storeLibrary();
  this.sw.setOnline(state === 'online');
});

Given('the shell is not cached and the device is offline', async function (this: ShellWorld) {
  this.sw = loadServiceWorker([], { build: 'b1' });
  await this.sw.install();
  await storeLibrary();
  this.sw.setOnline(false);
});

Given(/^no library is stored and the device is (online|offline)$/, async function (this: ShellWorld, state: string) {
  this.sw = await installWorker('b1');
  this.sw.setOnline(state === 'online');
});

When('I open the address {string}', async function (this: ShellWorld, url: string) {
  await navigate(this, url);
});

When('a page loads assets or calls the API', async function (this: ShellWorld) {
  const urls = ['/_next/static/chunks/main.js', '/icons/icon-32.png', '/supabase-api/rest/v1/compositions'];
  this.assets = [];
  for (const url of urls) this.assets.push((await this.sw.fetch(url, { mode: 'cors' })).answered);
});

Then('the service worker does not answer those requests', function (this: ShellWorld) {
  assert.deepEqual(this.assets, [false, false, false]);
});

When('I navigate and the server answers within 5 seconds', async function (this: ShellWorld) {
  this.sw.setServer(200);
  await navigate(this, '/songs');
});

Then('the service worker passes that answer through unchanged', function (this: ShellWorld) {
  assert.equal(this.answer, 'server 200');
});

When('I navigate and the server cannot be reached', async function (this: ShellWorld) {
  this.sw.setServer('unreachable');
  await navigate(this, '/songs');
});

When('I navigate and the server refuses the page with {int}', async function (this: ShellWorld, status: number) {
  this.sw.setServer(status);
  await navigate(this, '/songs');
});

When('I navigate and the server has not answered after 5 seconds', async function (this: ShellWorld) {
  this.sw.setServer('silent');
  void navigate(this, '/songs');
  await this.sw.passTime(5000);
});

Then('the service worker answers with the shell', function (this: ShellWorld) {
  assert.equal(this.answer, SHELL_FILES[SHELL]);
});

Then('I get the offline page as before', function (this: ShellWorld) {
  assert.equal(this.answer, 'cached /offline.html');
});

Then('the browser keeps waiting for the server, as before', async function (this: ShellWorld) {
  await this.sw.passTime(60_000);
  assert.equal(this.answer, undefined);
});

Given('the shell of an older build is cached', async function (this: ShellWorld) {
  this.sw = await installWorker('b1');
  assert.ok(this.sw.caches.stores.get('sfs-offline-b1')?.has(SHELL));
  await this.sw.caches.open('sfs-shell-older');
});

When('a new build installs and activates', async function (this: ShellWorld) {
  this.sw = await installWorker('b2', this.sw);
  await this.sw.activate();
});

Then('the older sfs-* caches are deleted and the shell of the new build is stored', async function (this: ShellWorld) {
  assert.deepEqual(await this.sw.caches.keys(), ['sfs-offline-b2']);
  assert.ok(this.sw.caches.stores.get('sfs-offline-b2')?.has(SHELL));
});

When('I tap a link inside the app and the server has not answered after 5 seconds', async function (this: ShellWorld) {
  this.sw.setServer('silent');
  this.answer = undefined;
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    watchNavigation('/songs/some-song', 'push', {
      currentUrl: () => 'http://localhost/songs',
      reportSilentServer: async (url) => (await this.sw.message({ type: 'server-silent', url })) === true,
      open: (url) => void (this.opened = url),
    });
    mock.timers.tick(SERVER_LIMIT_MS);
  } finally {
    mock.timers.reset();
  }
  await this.sw.passTime(0);
});

Then('the app opens that address again and the service worker answers at once with the shell', async function (this: ShellWorld) {
  assert.equal(this.opened, 'http://localhost/songs/some-song');
  await navigate(this, '/songs/some-song');
  assert.equal(this.answer, SHELL_FILES[SHELL]);
});
