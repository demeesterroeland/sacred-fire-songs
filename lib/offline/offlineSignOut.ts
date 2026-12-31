import { hasAuthCookie } from '@/lib/auth/suspendedAccount';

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
  wipe: () => Promise<void>;
}

/** How long the sign-out may wait for the server; it only revokes a session that is already gone from the device. */
const REVOKE_LIMIT_MS = 5000;

const browserDeps = (signOut: OfflineSignOutDeps['signOut']): OfflineSignOutDeps => ({
  signOut,
  cookies: () => document.cookie,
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
 */
export async function signOutThisDevice(deps: OfflineSignOutDeps): Promise<OfflineSignOutResult> {
  // Offline the revoke request fails, and a silent server never answers it: the check below decides.
  const limit = new Promise((resolve) => setTimeout(resolve, REVOKE_LIMIT_MS));
  await Promise.race([deps.signOut({ scope: 'local' }).catch(() => undefined), limit]);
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
