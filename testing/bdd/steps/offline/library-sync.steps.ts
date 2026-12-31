/**
 * Steps of Story 4.3.4 (#360), the sync engine and the Offline Mode switch, in
 * testing/bdd/features/offline/offline-library.feature: the real store (fake-indexeddb), the real engine and the real
 * rules, against a server in memory. The wiring to React (sign-out, events, the switch) is proven in Vitest (L3).
 */
import { Given, Then, When } from '@cucumber/cucumber';
import type { World } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { DEFAULT_PREFERENCES } from '@/context/UserPreferencesContext';
import { hasLibrary, openLibrary, openStoredLibrary, type LibraryBatch } from '@/lib/offline/libraryStore';
import { createLibrarySync } from '@/lib/offline/librarySync';
import { syncLibrary } from '@/lib/offline/sync';
import { RIVER_SONG, USER_A, USER_B } from '../../../support/offlineLibraryFixture';
import { fakeServer, tablesOfUserA, type FakeServer } from '../../../support/offlineSyncFixture';

const ME = { id: USER_A, displayName: 'Mia', role: 'musician' };
const SOMEBODY_ELSE = { id: USER_B, displayName: 'Ben', role: 'member' };

interface Device {
  server: FakeServer;
  sync: ReturnType<typeof createLibrarySync>;
  session: string | null;
  serverAnswers: boolean;
  now: string;
  /** Room for the songs of the playlists only. */
  full: boolean;
  /** What was stored, write by write. */
  writes: LibraryBatch[];
}
type SyncWorld = World & { device: Device };

/** A device on which I am signed in and nothing is stored; the catalogue has one song outside my playlists. */
function newDevice(): Device {
  const tables = tablesOfUserA();
  tables.compositions = [...tables.compositions, { ...RIVER_SONG, id: 'song-elsewhere', owner_id: USER_B }];
  const device: Device = {
    server: fakeServer(tables), session: USER_A, serverAnswers: true, now: '2026-12-31T12:00:00.000Z', full: false, writes: [],
    sync: createLibrarySync({
      sync: (options) => syncLibrary({ ...options, client: device.server.client, open: (userId) => openWatched(device, userId) }),
      sessionUserId: async () => device.session,
      hasSession: () => device.session !== null,
      serverAnswers: async () => device.serverAnswers,
      now: () => new Date(device.now),
    }),
  };
  return device;
}

async function openWatched(device: Device, userId: string) {
  const library = await openLibrary(userId);
  return {
    ...library,
    writeBatch: async (batch: LibraryBatch) => {
      if (device.full && batch.songs?.some((song) => song.id === 'song-elsewhere')) {
        throw new DOMException('No room', 'QuotaExceededError');
      }
      device.writes.push(batch);
      await library.writeBatch(batch);
    },
  };
}

/** What `OfflineLibrarySync` does for a signed-in user when the app starts, comes back online or to the front. */
async function startApp(device: Device) {
  await device.sync.claim(ME);
  await device.sync.refreshIfStale(ME);
}

const kindOf = (batch: LibraryBatch) => {
  if (batch.playlists) return 'playlists';
  if (batch.songs) return batch.songs.some((song) => song.id === 'song-elsewhere') ? 'catalogue' : 'playlist songs';
  return batch.favoriteIds && batch.recentlyViewedIds ? 'favourites and recently viewed' : null;
};

const storedMeta = async () => {
  const library = await openStoredLibrary();
  return library ? library.getMeta() : null;
};

Given('I am signed in, online, and Offline Mode is on', function (this: SyncWorld) {
  this.device = newDevice();
});

Given('there is no local library', async function () {
  assert.equal(await hasLibrary(), false);
});

When('the app starts', async function (this: SyncWorld) {
  await startApp(this.device);
});

Then(
  'my playlists, then the songs in them, then the rest of the catalogue, then favourites and recently viewed are stored',
  function (this: SyncWorld) {
    assert.deepEqual(this.device.writes.map(kindOf).filter(Boolean), [
      'playlists', 'playlist songs', 'catalogue', 'favourites and recently viewed',
    ]);
  }
);

Then('Preferences shows the last synced time, the number of songs and the storage used', function (this: SyncWorld) {
  // The row itself (OfflineLibraryRow) is an L3 test; it shows these three facts of the status.
  const { meta } = this.device.sync.getStatus();
  assert.equal(meta?.syncedAt, this.device.now);
  assert.equal(meta?.songCount, 3);
  assert.ok((meta?.bytesApprox ?? 0) > 0);
});

async function syncedDevice(at: string): Promise<Device> {
  const device = newDevice();
  device.now = at;
  await startApp(device);
  assert.equal((await storedMeta())?.syncedAt, at);
  return device;
}

Given('the local library is older than 1 hour', async function (this: SyncWorld) {
  this.device = await syncedDevice('2026-12-31T10:00:00.000Z');
  this.device.now = '2026-12-31T11:01:00.000Z';
});

When('the app starts or the device comes back online', async function (this: SyncWorld) {
  const { device } = this;
  let release = () => {};
  const slowServer = new Promise<void>((resolve) => (release = resolve));
  const { client } = device.server;
  const from = client.from.bind(client);
  // The server takes its time; the old copy has to stay readable meanwhile.
  device.server.client = { from: (table: string) => {
    const query = from(table) as unknown as { then: (...args: unknown[]) => unknown };
    const answer = query.then;
    query.then = (...args) => slowServer.then(() => answer.apply(query, args));
    return query;
  } } as unknown as typeof client;
  const refresh = startApp(device);
  while (!device.sync.getStatus().syncing) await new Promise((resolve) => setImmediate(resolve));
  assert.equal((await storedMeta())?.songCount, 3);
  release();
  await refresh;
});

Then('the library is refreshed in the background without blocking the page', async function (this: SyncWorld) {
  assert.equal((await storedMeta())?.syncedAt, this.device.now);
});

Given('my library was synced a few minutes ago', async function (this: SyncWorld) {
  this.device = await syncedDevice('2026-12-31T12:00:00.000Z');
  this.device.now = '2026-12-31T12:05:00.000Z';
});

When('I press "Sync now" in Preferences', async function (this: SyncWorld) {
  await this.device.sync.syncNow(ME);
});

Then('the library is refreshed and the last synced time updates', function (this: SyncWorld) {
  assert.equal(this.device.sync.getStatus().meta?.syncedAt, '2026-12-31T12:05:00.000Z');
});

Given('I never changed the Offline Mode preference', async function (this: SyncWorld) {
  this.device = await syncedDevice('2026-12-31T12:00:00.000Z');
});

Then('Offline Mode is on', function () {
  assert.equal(DEFAULT_PREFERENCES.offlineLibrary, true);
});

When('I turn Offline Mode off', async function (this: SyncWorld) {
  await this.device.sync.wipe();
});

Then('the local library is wiped and no further sync runs', async function (this: SyncWorld) {
  assert.equal(await hasLibrary(), false);
  assert.equal(this.device.sync.getStatus().syncing, false);
});

Given('the local library belongs to me', async function (this: SyncWorld) {
  this.device = await syncedDevice('2026-12-31T12:00:00.000Z');
  assert.equal((await storedMeta())?.ownerUserId, USER_A);
});

When('I sign out of the app', async function (this: SyncWorld) {
  this.device.session = null;
  await this.device.sync.wipe();
});

When('another user signs in on this device', async function (this: SyncWorld) {
  this.device.session = USER_B;
  await this.device.sync.claim(SOMEBODY_ELSE);
});

When('the app is online and the server says I am signed out', async function (this: SyncWorld) {
  this.device.session = null;
  await this.device.sync.wipeIfSignedOut();
});

When('my session ends while the server refuses this device', async function (this: SyncWorld) {
  Object.assign(this.device, { session: null, serverAnswers: false });
  await this.device.sync.wipeIfSignedOut();
});

Then('the local library is wiped', async function () {
  assert.equal(await openStoredLibrary(), null);
});

Then('the local library is kept', async function () {
  assert.equal((await storedMeta())?.songCount, 3);
});

Given('I am not signed in', async function (this: SyncWorld) {
  this.device = newDevice();
  this.device.session = null;
  await this.device.sync.wipeIfSignedOut();
});

Then('no local library is created', async function (this: SyncWorld) {
  // Even when the page still thinks somebody is signed in.
  await startApp(this.device);
  assert.equal(await hasLibrary(), false);
  assert.deepEqual(this.device.server.queries, []);
});

Given('the browser refuses to store the whole catalogue', async function (this: SyncWorld) {
  this.device = newDevice();
  this.device.full = true;
  await startApp(this.device);
});

Then('the songs of my playlists are kept and Preferences says the library is partial', async function (this: SyncWorld) {
  const library = await openStoredLibrary();
  assert.deepEqual((await library?.getSongs())?.map((song) => song.id), ['song-draft', 'song-river']);
  assert.equal(this.device.sync.getStatus().meta?.partial, 'storage-full');
});
