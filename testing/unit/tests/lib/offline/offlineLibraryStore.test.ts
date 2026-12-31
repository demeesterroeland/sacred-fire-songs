/**
 * The offline library store (Story 4.3.3, #359): IndexedDB on the device, tied to one user. fake-indexeddb runs it in
 * Node; every test starts from an empty browser. Behaviour: testing/bdd/features/offline/offline-library.feature.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { openLibrary } from '@/lib/offline/libraryStore';
import { installFreshIndexedDb } from '../../../../bdd/support/offlineLibraryHarness';
import { FULL_BATCH, USER_A, USER_B } from '../../../../support/offlineLibraryFixture';

beforeEach(() => {
  installFreshIndexedDb();
});

/** A device on which user A has synced everything. */
async function storedForA() {
  const library = await openLibrary(USER_A);
  await library.writeBatch({ ...FULL_BATCH, syncedAt: '2026-12-30T12:00:00Z' });
  return library;
}

describe('one user per device', () => {
  it('keeps the copy when the same user opens it again', async () => {
    (await storedForA()).close();
    const again = await openLibrary(USER_A);
    expect((await again.getMeta())?.syncedAt).toBe('2026-12-30T12:00:00Z');
    expect(await again.getFavoriteIds()).toEqual(['song-river']);
  });

  it('wipes the copy before another user can read or write', async () => {
    (await storedForA()).close();
    const b = await openLibrary(USER_B);
    expect(await b.getMeta()).toMatchObject({ ownerUserId: USER_B, syncedAt: null, songCount: 0 });
    expect(await b.getFavoriteIds()).toEqual([]);
  });

  it('refuses a late write and read of the previous user', async () => {
    const a = await storedForA();
    const b = await openLibrary(USER_B);
    await expect(a.writeBatch({ favoriteIds: ['song-river'] })).rejects.toThrow('another user');
    await expect(a.getFavoriteIds()).rejects.toThrow('another user');
    expect(await b.getFavoriteIds()).toEqual([]);
  });
});
