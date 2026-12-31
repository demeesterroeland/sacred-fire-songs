/**
 * The sync engine of the offline library (Story 4.3.4, #360; Epic 4.3, #357): copies the text library the signed-in
 * user can read from the server into the store on this device. No React; the Supabase client is given.
 *
 * Every sync is a full one: the tables have no "changed at" to ask for. What the server no longer gives is removed in
 * the same write that marks the sync as finished, so a sync that breaks off never leaves less than there was.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { LibraryMeta, openLibrary } from './libraryStore';

/** A copy older than this is refreshed. */
export const STALE_AFTER_MS = 60 * 60 * 1000;
/** How long one request may take. Generous: a page of songs on a slow connection is slow, not lost. */
export const SYNC_REQUEST_LIMIT_MS = 60_000;

export interface SyncUser {
  id: string;
  displayName: string | null;
  role: string | null;
}

export interface SyncOptions {
  client: SupabaseClient;
  user: SyncUser;
  /**
   * Is this user still signed in, according to the session on this device? Asked before every write: without a session
   * the server answers with the public rows only and reports no error, which would look like "the rest was deleted".
   */
  isCurrentUser: () => Promise<boolean>;
  now?: () => Date;
  open?: typeof openLibrary;
}

/** `stopped`: somebody signed out, another user signed in, or the library was wiped meanwhile. */
export type SyncResult = 'complete' | 'storage-full' | 'stopped';

export function isStale(_meta: Pick<LibraryMeta, 'syncedAt' | 'partial'>, _now: Date): boolean {
  return false; // not built yet
}

export async function syncLibrary(_options: SyncOptions): Promise<SyncResult> {
  return 'stopped'; // not built yet
}
