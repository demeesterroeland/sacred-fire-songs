/**
 * Reuse the last generated playlist PDF while the playlist is unchanged (#304).
 *
 * "Dirty" is decided by a fingerprint of everything that ends up in the PDF:
 * playlist title/description, the ordered songs with their content, key, capo,
 * transposition, URL, beats and sources, plus the interface language, the site URL and the
 * user. Any change (order, added, removed, song edited, language switched)
 * gives a new fingerprint and therefore a fresh PDF.
 *
 * One cache entry per user + playlist (overwritten on regeneration), stored in
 * IndexedDB in the browser. Cache problems never block an export: they fall
 * back to generating the PDF.
 */

import type { ExportSongData } from './pdfExport';
import { sortSources } from '@/lib/songs/versionSources';

export interface ExportFingerprintInput {
  userId: string;
  playlistId: string;
  locale: string;
  baseUrl?: string;
  title: string;
  description?: string | null;
  songs: ExportSongData[];
}

export interface CachedPdf {
  fingerprint: string;
  blob: Blob;
}

export interface PdfCacheStore {
  get(key: string): Promise<CachedPdf | undefined>;
  set(key: string, entry: CachedPdf): Promise<void>;
  clear(): Promise<void>;
}

export const pdfCacheKey = (userId: string, playlistId: string) => `${userId}:${playlistId}`;

/** SHA-256 (hex) of the export input in a fixed field order. */
export async function exportFingerprint(input: ExportFingerprintInput): Promise<string> {
  const canonical = JSON.stringify([
    input.userId,
    input.playlistId,
    input.locale,
    input.baseUrl ?? '',
    input.title,
    input.description ?? '',
    input.songs.map((s) => [
      s.title,
      s.author ?? '',
      s.key ?? '',
      s.capo ?? null,
      s.transposition ?? null,
      s.tuning ?? '',
      s.beats ?? '',
      // Source credit lines: book, page, compiler, original title and primary flag of every source, in the order the sheet
      // prints them, so the order the database returns them in does not matter.
      sortSources(s.sources ?? [], input.locale).map((r) => [r.id, r.is_primary, r.page ?? '', r.original_title ?? '', r.songbooks]),
      s.url ?? '',
      s.content,
    ]),
  ]);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Returns the cached PDF when the fingerprint matches, otherwise generates and stores a new one. */
export async function getOrCreatePdf({
  store,
  key,
  fingerprint,
  generate,
}: {
  store: PdfCacheStore;
  key: string;
  fingerprint: string;
  generate: () => Promise<Blob>;
}): Promise<{ blob: Blob; reused: boolean }> {
  try {
    const cached = await store.get(key);
    if (cached?.fingerprint === fingerprint) return { blob: cached.blob, reused: true };
  } catch {
    // Unreadable cache: generate below.
  }
  const blob = await generate();
  try {
    await store.set(key, { fingerprint, blob });
  } catch {
    // Unwritable cache (quota, private mode): the export itself still succeeds.
  }
  return { blob, reused: false };
}

export function memoryPdfStore(): PdfCacheStore {
  const entries = new Map<string, CachedPdf>();
  return {
    get: async (key) => entries.get(key),
    set: async (key, entry) => void entries.set(key, entry),
    clear: async () => entries.clear(),
  };
}

const DB_NAME = 'sacred-fire-songs-pdf-cache';
const STORE = 'pdfs';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function run<T>(mode: IDBTransactionMode, op: (store: IDBObjectStore) => IDBRequest): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const request = op(tx.objectStore(STORE));
        tx.oncomplete = () => {
          db.close();
          resolve(request.result as T);
        };
        // A failed request also aborts the transaction; a full disk at commit only aborts it.
        tx.onabort = () => {
          db.close();
          reject(tx.error);
        };
      })
  );
}

/** Browser store (IndexedDB); falls back to an in-memory store when IndexedDB is unavailable. */
export function browserPdfStore(): PdfCacheStore {
  if (typeof indexedDB === 'undefined') return memoryPdfStore();
  return {
    get: (key) => run<CachedPdf | undefined>('readonly', (s) => s.get(key)),
    set: (key, entry) => run<void>('readwrite', (s) => s.put(entry, key)),
    clear: () => run<void>('readwrite', (s) => s.clear()),
  };
}

/** How long a sign-out waits for the cache: it must not hang on an IndexedDB that never answers. */
const CLEAR_TIMEOUT_MS = 2_000;

/** Forget every cached PDF, e.g. on sign-out so private playlists don't linger on a shared device. */
export async function clearPdfCache(): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      browserPdfStore().clear(),
      new Promise<void>((resolve) => (timer = setTimeout(resolve, CLEAR_TIMEOUT_MS))),
    ]);
  } catch {
    // Nothing cached or IndexedDB blocked.
  } finally {
    clearTimeout(timer);
  }
}
