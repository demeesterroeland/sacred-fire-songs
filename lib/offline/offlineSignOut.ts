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

/** Signs this device out and wipes the saved library. */
export async function signOutThisDevice(_deps: OfflineSignOutDeps): Promise<OfflineSignOutResult> {
  return { signedOut: false, libraryWiped: false };
}
