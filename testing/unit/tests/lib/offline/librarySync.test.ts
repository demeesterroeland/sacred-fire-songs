/**
 * When the offline library is synced and when it is wiped (Story 4.3.4, #360). The store is the real one on
 * fake-indexeddb, the server is `fakeServer`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { hasLibrary, openLibrary, openStoredLibrary } from '@/lib/offline/libraryStore';
import { syncLibrary } from '@/lib/offline/sync';
import { createLibrarySync, ownServerAnswers, type LibrarySyncDeps } from '@/lib/offline/librarySync';
import { installFreshIndexedDb } from '../../../../bdd/support/offlineLibraryHarness';
import { FULL_BATCH, USER_A, USER_B } from '../../../../support/offlineLibraryFixture';
import { fakeServer } from '../../../../support/offlineSyncFixture';

const MIA = { id: USER_A, displayName: 'Mia', role: 'musician' };
const BEN = { id: USER_B, displayName: 'Ben', role: 'member' };

function setup(overrides: Partial<LibrarySyncDeps> = {}) {
  const server = fakeServer();
  const state = { now: '2026-12-31T12:00:00.000Z', signedIn: USER_A as string | null, answers: true };
  const sync = createLibrarySync({
    sync: (options) => syncLibrary({ ...options, client: server.client }),
    sessionUserId: async () => state.signedIn,
    hasSession: () => state.signedIn !== null,
    serverAnswers: async () => state.answers,
    now: () => new Date(state.now),
    ...overrides,
  });
  return { sync, server, state };
}

const syncedAt = async () => {
  const library = await openStoredLibrary();
  return library ? (await library.getMeta()).syncedAt : null;
};

beforeEach(() => {
  installFreshIndexedDb();
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

describe('syncing', () => {
  it('fills an empty device and tells what is stored', async () => {
    const { sync } = setup();
    await sync.refreshIfStale(MIA);
    expect(sync.getStatus()).toMatchObject({ syncing: false, failed: false, meta: { songCount: 2, syncedAt: '2026-12-31T12:00:00.000Z' } });
  });

  it('asks the server nothing while the copy is fresh, and again after an hour', async () => {
    const { sync, server, state } = setup();
    await sync.refreshIfStale(MIA);
    const requests = server.queries.length;
    state.now = '2026-12-31T12:59:00.000Z';
    await sync.refreshIfStale(MIA);
    expect(server.queries.length).toBe(requests);
    expect(sync.getStatus().meta?.songCount).toBe(2);
    state.now = '2026-12-31T13:01:00.000Z';
    await sync.refreshIfStale(MIA);
    expect(await syncedAt()).toBe('2026-12-31T13:01:00.000Z');
  });

  it('"Sync now" refreshes a fresh copy too', async () => {
    const { sync, state } = setup();
    await sync.refreshIfStale(MIA);
    state.now = '2026-12-31T12:05:00.000Z';
    await sync.syncNow(MIA);
    expect(sync.getStatus().meta?.syncedAt).toBe('2026-12-31T12:05:00.000Z');
  });

  it('runs one sync at a time and says when it is busy', async () => {
    const { sync, server } = setup();
    const seen: boolean[] = [];
    sync.subscribe(() => seen.push(sync.getStatus().syncing));
    await Promise.all([sync.syncNow(MIA), sync.syncNow(MIA), sync.refreshIfStale(MIA)]);
    expect(server.queries.filter((query) => query.table === 'playlists')).toHaveLength(2); // one page and the empty one
    expect(seen).toContain(true);
    expect(sync.getStatus().syncing).toBe(false);
  });

  it('reports a failure, keeps the old copy and works again the next time', async () => {
    const { sync, server } = setup();
    await sync.syncNow(MIA);
    server.before = () => ({ message: 'boom' });
    await sync.syncNow(MIA);
    expect(sync.getStatus()).toMatchObject({ syncing: false, failed: true, meta: { songCount: 2 } });
    server.before = undefined;
    await sync.syncNow(MIA);
    expect(sync.getStatus().failed).toBe(false);
  });

  it('tells what is stored when a first sync breaks off after the playlists', async () => {
    const { sync, server } = setup();
    server.before = ({ table }) => (table === 'songbooks' ? { message: 'boom' } : undefined);
    await sync.syncNow(MIA);
    expect(sync.getStatus()).toMatchObject({ syncing: false, failed: true, meta: { partial: 'interrupted', songCount: 2 } });
  });

  it('survives a browser without IndexedDB', async () => {
    vi.stubGlobal('indexedDB', undefined);
    const { sync } = setup();
    await sync.refreshIfStale(MIA);
    await sync.wipeIfSignedOut();
    expect(sync.getStatus()).toMatchObject({ syncing: false, failed: true, meta: null });
    vi.unstubAllGlobals();
  });
});

describe('wiping', () => {
  it('empties the device and the status', async () => {
    const { sync } = setup();
    await sync.syncNow(MIA);
    await sync.wipe();
    expect(await hasLibrary()).toBe(false);
    expect(sync.getStatus()).toEqual({ syncing: false, failed: false, meta: null });
  });

  it('stops a sync that is still running', async () => {
    const { sync, server } = setup();
    let wiped: Promise<void> | undefined;
    server.before = ({ table }) => void (table === 'songbooks' && (wiped ??= sync.wipe()));
    await sync.syncNow(MIA);
    await wiped;
    expect(await hasLibrary()).toBe(false);
    expect(sync.getStatus()).toEqual({ syncing: false, failed: false, meta: null });
  });

  it('leaves nothing behind, at whatever moment of opening the store it comes', async () => {
    for (let steps = 0; steps < 12; steps++) {
      const { sync } = setup();
      const claiming = sync.claim(MIA);
      for (let i = 0; i < steps; i++) await Promise.resolve();
      await Promise.all([claiming, sync.wipe()]);
      expect(await hasLibrary(), `wiped after ${steps} steps`).toBe(false);
    }
  });

  it('can sync again right after a wipe, while the old sync is still busy', async () => {
    const { client } = fakeServer();
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    let first = true;
    const { sync } = setup({
      sync: async (options) => {
        if (first) {
          first = false;
          await held;
        }
        return syncLibrary({ ...options, client });
      },
    });
    const running = sync.syncNow(MIA);
    await vi.waitFor(() => expect(first).toBe(false));
    await sync.wipe();
    await sync.syncNow(MIA);
    release();
    await running;
    expect(sync.getStatus()).toMatchObject({ syncing: false, failed: false, meta: { songCount: 2 } });
  });

  it('takes the copy of another user away as soon as this user is known', async () => {
    const { sync, state } = setup();
    await sync.syncNow(MIA);
    state.signedIn = USER_B;
    await sync.claim(BEN);
    expect(await openStoredLibrary()).toBeNull();
    expect(sync.getStatus().meta).toMatchObject({ ownerUserId: USER_B, songCount: 0 });
  });

  it('never claims the device for a user who is no longer signed in', async () => {
    const { sync, state } = setup();
    await sync.syncNow(MIA);
    await sync.claim(BEN); // the session on this device is still Mia's
    expect((await openStoredLibrary()) !== null).toBe(true);
    state.signedIn = null;
    await sync.claim(MIA);
    expect((await openStoredLibrary()) !== null).toBe(true);
  });
});

describe('signed out behind the back of the app', () => {
  const stored = async () => {
    const library = await openLibrary(USER_A);
    await library.writeBatch({ ...FULL_BATCH, syncedAt: '2026-12-31T11:00:00Z' });
    library.close();
  };

  it('wipes when the session is gone and the server answers', async () => {
    const { sync, state } = setup();
    await stored();
    state.signedIn = null;
    await sync.wipeIfSignedOut();
    expect(await hasLibrary()).toBe(false);
  });

  it('keeps the copy while the session is there', async () => {
    const { sync } = setup();
    await stored();
    await sync.wipeIfSignedOut();
    expect(await hasLibrary()).toBe(true);
  });

  it('keeps the copy when the server refuses or is unreachable: then nobody said "signed out"', async () => {
    const { sync, state } = setup();
    await stored();
    Object.assign(state, { signedIn: null, answers: false });
    await sync.wipeIfSignedOut();
    expect(await hasLibrary()).toBe(true);
  });

  it('keeps the copy of somebody who signs in while the server is asked', async () => {
    const { sync, state } = setup({
      hasSession: () => false, // the cookie of the new session is not there yet
      serverAnswers: async () => {
        await sync.claim(BEN);
        return true;
      },
    });
    await stored();
    state.signedIn = USER_B;
    await sync.wipeIfSignedOut();
    expect(sync.getStatus().meta?.ownerUserId).toBe(USER_B);
    expect(await hasLibrary()).toBe(true);
  });

  it('asks the server nothing for a guest without a copy', async () => {
    const serverAnswers = vi.fn(async () => true);
    const { sync, state } = setup({ serverAnswers });
    state.signedIn = null;
    await sync.wipeIfSignedOut();
    expect(serverAnswers).not.toHaveBeenCalled();
  });
});

describe('does our own server answer?', () => {
  const answer = (status: number, type: string) => vi.stubGlobal('fetch', async () => new Response('', { status, headers: { 'content-type': type } }));
  afterEach(() => vi.unstubAllGlobals());

  it('yes, when it sends the manifest of the app', async () => {
    answer(200, 'application/manifest+json');
    expect(await ownServerAnswers()).toBe(true);
  });

  it.each([
    ['a sign-in page of the Wi-Fi network', 200, 'text/html'],
    ['a refusal', 403, 'application/manifest+json'],
  ])('no, for %s', async (_name, status, type) => {
    answer(status, type);
    expect(await ownServerAnswers()).toBe(false);
  });

  it('no, without a connection', async () => {
    vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('Failed to fetch')));
    expect(await ownServerAnswers()).toBe(false);
  });
});
