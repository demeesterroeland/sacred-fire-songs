/**
 * IndexedDB harness for the offline library (Story 4.3.2, #358).
 *
 * fake-indexeddb runs IndexedDB in Node, so the local library store can be
 * tested without a browser. Every scenario gets a brand-new factory, hence an
 * empty database. Shared by the Cucumber hook of testing/bdd/steps/offline/offline-library.steps.ts and by Vitest
 * (testing/unit/tests/lib/offline/offlineLibraryHarness.test.ts).
 */
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';

export const TEST_DB_NAME = 'sfs-offline-library-harness-selftest';

/** A new, empty IndexedDB: no database exists in it yet. */
export function freshIndexedDb(): IDBFactory {
  return new IDBFactory();
}

/**
 * Makes a fresh factory the global `indexedDB` (as in a browser), so code under
 * test that calls `indexedDB.open(...)` starts from an empty database.
 */
export function installFreshIndexedDb(): IDBFactory {
  const idb = freshIndexedDb();
  Object.assign(globalThis, { indexedDB: idb, IDBKeyRange });
  return idb;
}

/** Opens the self-test database (one store `items`, keyPath `id`). */
export function openTestDb(idb: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = idb.open(TEST_DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('items', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** The number of rows in every store of a database, read without the app's own store module. */
export async function countRows(name: string): Promise<Record<string, number>> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(name);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const names = [...db.objectStoreNames];
  const tx = db.transaction(names);
  const counts = await Promise.all(
    names.map(
      (store) =>
        new Promise<[string, number]>((resolve, reject) => {
          const request = tx.objectStore(store).count();
          request.onsuccess = () => resolve([store, request.result]);
          request.onerror = () => reject(request.error);
        })
    )
  );
  db.close();
  return Object.fromEntries(counts);
}

/** A library of another schema version: other stores, and a `meta` record that says a sync was complete. */
export function createOldLibrary(name: string, version: number, ownerUserId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, version);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore('oldStore').put('old row', 'x');
      db.createObjectStore('songs', { keyPath: 'id' }).put({ id: 'old-song' });
      db.createObjectStore('meta').put({ ownerUserId, schemaVersion: version, syncedAt: '2026-01-01T00:00:00Z' }, 'library');
    };
    request.onsuccess = () => {
      request.result.close();
      resolve();
    };
    request.onerror = () => reject(request.error);
  });
}
