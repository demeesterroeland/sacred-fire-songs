/**
 * Steps of Story 4.3.3 (#359), the local library store, in testing/bdd/features/offline/offline-library.feature.
 * The Before hook of offline-library.steps.ts gives every scenario an empty IndexedDB.
 */
import { Given, Then, When } from '@cucumber/cucumber';
import type { World } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { openLibrary, type OfflineLibrary } from '@/lib/offline/libraryStore';
import { FULL_BATCH, USER_A, USER_B } from '../../../support/offlineLibraryFixture';

type StoreWorld = World & { library: OfflineLibrary; previous: OfflineLibrary };

const USERS: Record<string, string> = { A: USER_A, B: USER_B };
const SYNCED_AT = '2026-12-30T12:00:00Z';

async function syncedLibrary(userId: string) {
  const library = await openLibrary(userId);
  await library.writeBatch({ ...FULL_BATCH, syncedAt: SYNCED_AT });
  return library;
}

Given('the local library belongs to user {string}', async function (this: StoreWorld, name: string) {
  this.previous = await syncedLibrary(USERS[name]);
});

When('the store is opened for user {string}', async function (this: StoreWorld, name: string) {
  this.library = await openLibrary(USERS[name]);
});

Then('the store is wiped before anything is written or read for {string}', async function (this: StoreWorld, name: string) {
  const meta = await this.library.getMeta();
  assert.equal(meta?.ownerUserId, USERS[name]);
  assert.equal(meta?.syncedAt, null);
  assert.deepEqual(await this.library.getFavoriteIds(), []);
  await assert.rejects(this.previous.getFavoriteIds(), /another user/);
});
