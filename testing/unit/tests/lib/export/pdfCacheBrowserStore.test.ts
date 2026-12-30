// The browser's PDF store when IndexedDB does not cooperate (#304, #799): neither an export nor a sign-out may hang on it.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { browserPdfStore, clearPdfCache } from '@/lib/export/pdfCache';

type Handler = (() => void) | null;

/** IndexedDB that opens, but aborts every transaction, as browsers do when the disk is full at commit. */
function abortingIndexedDb() {
  const transaction = () => {
    const tx = { error: new Error('QuotaExceededError'), onabort: null as Handler, objectStore: () => ({ put: () => ({}), clear: () => ({}) }) };
    setTimeout(() => tx.onabort?.(), 0);
    return tx;
  };
  return {
    open: () => {
      const request = { result: { transaction, close: () => {} }, onsuccess: null as Handler };
      setTimeout(() => request.onsuccess?.(), 0);
      return request;
    },
  };
}

/** 'pending' when the promise has not settled after `ms` of fake time. */
async function outcome(promise: Promise<unknown>, ms: number) {
  let result = 'pending';
  promise.then(
    () => (result = 'done'),
    (error: Error) => (result = error.message)
  );
  await vi.advanceTimersByTimeAsync(ms);
  return result;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('browserPdfStore()', () => {
  it('reports an aborted write instead of waiting for ever', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('indexedDB', abortingIndexedDb());
    const write = browserPdfStore().set('k', { fingerprint: 'f', blob: new Blob(['pdf']) });
    expect(await outcome(write, 60_000)).toBe('QuotaExceededError');
  });
});

describe('clearPdfCache()', () => {
  it('lets sign-out go on after two seconds when IndexedDB never answers', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('indexedDB', { open: () => ({}) });
    const clear = clearPdfCache();
    expect(await outcome(clear, 1_900)).toBe('pending');
    expect(await outcome(clear, 200)).toBe('done');
  });
});
