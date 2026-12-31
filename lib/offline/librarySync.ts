/**
 * Decides when the offline library on this device is synced and when it is wiped (Story 4.3.4, #360), and tells
 * Preferences how it stands. One per page. The store and the engine are loaded on first use, so a page of a guest
 * without a copy does not pay for them.
 */
import { hasAuthCookie } from '@/lib/auth/suspendedAccount';
import { createClient } from '@/lib/supabase/client';
import type { LibraryMeta, OfflineLibrary } from './libraryStore';
import type { SyncOptions, SyncResult, SyncUser } from './sync';

export interface LibraryStatus {
  syncing: boolean;
  /** What is stored for the current user; null while unknown or without a copy. */
  meta: LibraryMeta | null;
  /** The last sync broke off on an error. */
  failed: boolean;
}

export interface LibrarySyncDeps {
  sync: (options: Omit<SyncOptions, 'client'>) => Promise<SyncResult>;
  /** The user of the session on this device. */
  sessionUserId: () => Promise<string | null>;
  /** False only when the session is certainly gone from this device. */
  hasSession: () => boolean;
  /** Does our own server answer normally? A server that refuses this device says nothing about the session. */
  serverAnswers: () => Promise<boolean>;
  now: () => Date;
}

export const IDLE: LibraryStatus = { syncing: false, meta: null, failed: false };

const loadStore = () => import('./libraryStore');

export function createLibrarySync(deps: LibrarySyncDeps) {
  let status = IDLE;
  const listeners = new Set<() => void>();
  /** Goes up with every wipe and every other user: whatever was started before may not write or report any more. */
  let turn = 0;
  let owner: string | null = null;
  let running: Promise<void> | null = null;

  const report = (change: Partial<LibraryStatus>) => {
    status = { ...status, ...change };
    for (const listener of listeners) listener();
  };

  const startTurn = (userId: string | null) => {
    turn += 1;
    owner = userId;
    running = null;
    report(IDLE);
  };

  /** Runs `work` for this user; its failure is reported, unless the turn is over by then. */
  const attempt = async (work: (isCurrent: () => boolean) => Promise<void>) => {
    const mine = turn;
    try {
      await work(() => turn === mine);
    } catch (error) {
      if (turn !== mine) return;
      console.warn('[offline library]', error);
      report({ syncing: false, failed: true });
    }
  };

  const signedIn = async (user: SyncUser) => (await deps.sessionUserId()) === user.id;

  /** Opens the library for this user, which wipes a copy of somebody else; null when it is not this user's turn. */
  async function open(user: SyncUser, isCurrent: () => boolean): Promise<OfflineLibrary | null> {
    if (!(await signedIn(user)) || !isCurrent()) return null;
    const { openLibrary } = await loadStore();
    // Checked in the same tick as the open: a wipe that comes later is noticed by the store itself.
    return isCurrent() ? openLibrary(user.id) : null;
  }

  async function readMeta(user: SyncUser, isCurrent: () => boolean): Promise<LibraryMeta | null> {
    const library = await open(user, isCurrent);
    if (!library) return null;
    try {
      const meta = await library.getMeta();
      if (isCurrent()) report({ meta });
      return meta;
    } finally {
      library.close();
    }
  }

  function takeTurn(user: SyncUser) {
    if (owner !== user.id) startTurn(user.id);
  }

  /** The device now belongs to this user: a copy of somebody else goes at once, also when nothing is synced yet. */
  async function claim(user: SyncUser) {
    takeTurn(user);
    await attempt(async (isCurrent) => void (await readMeta(user, isCurrent)));
  }

  function syncNow(user: SyncUser): Promise<void> {
    takeTurn(user);
    if (running) return running;
    const run: Promise<void> = attempt(async (isCurrent) => {
      report({ syncing: true, failed: false });
      try {
        await deps.sync({ user, now: deps.now, isCurrentUser: async () => isCurrent() && (await signedIn(user)) && isCurrent() });
      } finally {
        // Also after a failure: the playlists may be stored by then. Reads nothing when the turn is over.
        await readMeta(user, isCurrent).catch(() => undefined);
      }
      if (isCurrent()) report({ syncing: false });
    }).finally(() => {
      if (running === run) running = null;
    });
    running = run;
    return run;
  }

  async function refreshIfStale(user: SyncUser) {
    takeTurn(user);
    if (running) return running;
    let stale = false;
    await attempt(async (isCurrent) => {
      const meta = await readMeta(user, isCurrent);
      if (!meta) return;
      const { isStale } = await import('./sync');
      stale = isCurrent() && isStale(meta, deps.now());
    });
    if (stale) await syncNow(user);
  }

  async function wipe() {
    startTurn(null);
    await (await loadStore()).wipeLibrary();
  }

  /**
   * The page has no user. Wipes the copy when that is because the session is over: it is gone from this device, and
   * our server answers. Without that answer the copy stays, because losing the connection must never cost the songs.
   */
  async function wipeIfSignedOut() {
    if (deps.hasSession()) return;
    await attempt(async (isCurrent) => {
      if (!(await (await loadStore()).hasLibrary())) return;
      // Somebody may have signed in meanwhile.
      if (!(await deps.serverAnswers()) || deps.hasSession() || !isCurrent()) return;
      await wipe();
    });
  }

  return {
    getStatus: () => status,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    claim,
    refreshIfStale,
    syncNow,
    wipe,
    wipeIfSignedOut,
  };
}

/** A Wi-Fi network with a sign-in page answers every address with 200 and HTML, so the type counts too. */
export const ownServerAnswers = () =>
  fetch('/manifest.webmanifest', { cache: 'no-store' }).then(
    (response) => response.ok && !!response.headers.get('content-type')?.includes('manifest'),
    () => false
  );

/** The one of this page. */
export const librarySync = createLibrarySync({
  sync: async (options) => (await import('./sync')).syncLibrary({ ...options, client: createClient() }),
  sessionUserId: async () => (await createClient().auth.getSession()).data.session?.user.id ?? null,
  hasSession: () => hasAuthCookie(document.cookie),
  serverAnswers: ownServerAnswers,
  now: () => new Date(),
});
