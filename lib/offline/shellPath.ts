/** The page public/sw.js stores and shows when the server gives none (Story 4.3.5, #361). */
export const OFFLINE_SHELL_PATH = '/offline-shell';

/** `returnPath` is the path plus query the proxy passes on. */
export function isOfflineShell(returnPath: string | null): boolean {
  return returnPath?.split(/[?#]/)[0] === OFFLINE_SHELL_PATH;
}
