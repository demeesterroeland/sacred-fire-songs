import type { LibraryMeta } from './libraryStore';
import type { SyncUser } from './sync';

export interface LibraryStatus {
  syncing: boolean;
  /** What is stored for the current user; null while unknown or without a copy. */
  meta: LibraryMeta | null;
  /** The last sync broke off on an error. */
  failed: boolean;
}

export interface LibrarySyncDeps {
  sync: typeof import('./sync').syncLibrary;
  sessionUserId: () => Promise<string | null>;
  hasSession: () => boolean;
  serverAnswers: () => Promise<boolean>;
  now: () => Date;
}

export const IDLE: LibraryStatus = { syncing: false, meta: null, failed: false };

/** Not built yet. */
export function createLibrarySync(_deps: LibrarySyncDeps) {
  return {
    getStatus: (): LibraryStatus => IDLE,
    subscribe: (_onChange: () => void) => () => undefined as void,
    claim: async (_user: SyncUser): Promise<void> => undefined,
    refreshIfStale: async (_user: SyncUser): Promise<void> => undefined,
    syncNow: async (_user: SyncUser): Promise<void> => undefined,
    wipe: async (): Promise<void> => undefined,
    wipeIfSignedOut: async (): Promise<void> => undefined,
  };
}
