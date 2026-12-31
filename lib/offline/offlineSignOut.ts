import { hasAuthCookie, isAuthCookieName } from '@/lib/auth/suspendedAccount';

/** What an offline sign-out did on this device (Story 4.3.7, #363). */
export interface OfflineSignOutResult {
  /** The session is gone from the device. */
  signedOut: boolean;
  /** The saved library is gone from the device (only tried after the session is gone). */
  libraryWiped: boolean;
}

export interface OfflineSignOutDeps {
  signOut: (options: { scope: 'local' }) => Promise<unknown>;
  cookies: () => string;
  /** Deletes the session cookies, for when `signOut` has not done so in time. */
  removeSession: () => void;
  wipe: () => Promise<void>;
}

/** How long the sign-out may wait for the Supabase client, which may be waiting for a server that is not there. */
const REVOKE_LIMIT_MS = 5000;

const browserDeps = (signOut: OfflineSignOutDeps['signOut']): OfflineSignOutDeps => ({
  signOut,
  cookies: () => document.cookie,
  removeSession: () => {
    for (const pair of document.cookie.split(';')) {
      const name = pair.split('=')[0].trim();
      // The path the Supabase client writes them with.
      if (isAuthCookieName(name)) document.cookie = `${name}=; path=/; max-age=0`;
    }
  },
  wipe: async () => {
    // Imported here, so the library code never loads on an online page.
    const { wipeLibrary } = await import('@/lib/offline/libraryStore');
    await wipeLibrary();
  },
});

/**
 * Signs this device out and wipes the saved library. `scope: 'local'` removes the session from the device before
 * the revoke request goes out, so a failing request does not matter: what counts is that the session cookie is
 * gone. Only then is the library wiped, and the result says what really happened.
 *
 * With an expired token the client first tries to refresh the session, for up to 30 seconds without a connection. The
 * session is then removed here; the client does not store a refreshed session once the stored one is gone.
 */
export async function signOutThisDevice(deps: OfflineSignOutDeps): Promise<OfflineSignOutResult> {
  // Offline the revoke request fails, and a silent server never answers it: the check below decides.
  const limit = new Promise((resolve) => setTimeout(resolve, REVOKE_LIMIT_MS));
  await Promise.race([deps.signOut({ scope: 'local' }).catch(() => undefined), limit]);
  if (hasAuthCookie(deps.cookies())) deps.removeSession();
  if (hasAuthCookie(deps.cookies())) return { signedOut: false, libraryWiped: false };
  try {
    await deps.wipe();
    return { signedOut: true, libraryWiped: true };
  } catch {
    return { signedOut: true, libraryWiped: false };
  }
}

/** The browser's own version: `signOut` of the Supabase client, `document.cookie`, the IndexedDB library. */
export const signOutThisDeviceInBrowser = (signOut: OfflineSignOutDeps['signOut']) => signOutThisDevice(browserDeps(signOut));
