/**
 * Steps of Story 4.3.5 (#361), the service worker with the offline shell, in
 * testing/bdd/features/offline/offline-library.feature. public/sw.js runs in a Node vm sandbox; the Before hook of
 * offline-library.steps.ts gives every scenario an empty IndexedDB.
 */
import { Then, When } from '@cucumber/cucumber';
import type { World } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { loadServiceWorker, type ServiceWorkerHarness } from '../../support/offlineHarness';
import { SHELL_FILES } from '../../../support/offlineShellFixture';

type ShellWorld = World & { sw: ServiceWorkerHarness };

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
