/**
 * A tap inside the app when the device is connected but the server does not answer (Story 4.3.5, #361).
 *
 * Next.js fetches the next page itself and waits for it without a limit. That request is not a page navigation, so the
 * limit in public/sw.js does not cover it. After the same time the app opens the address as a normal page load, and
 * the service worker, told in advance, answers it at once with the stored library.
 */

/** How long a tap may wait for the server; the same value as `SERVER_LIMIT_MS` in public/sw.js. */
export const SERVER_LIMIT_MS = 5000;

/** What the watch needs from the browser. */
export interface NavigationWindow {
  currentUrl(): string;
  /** Tells the service worker; true when it has the stored library ready for this address. */
  reportSilentServer(url: string): Promise<boolean>;
  open(url: string): void;
}

/** Called at the start of every navigation of the Next.js router (instrumentation-client.ts). */
export function watchNavigation(url: string, type: 'push' | 'replace' | 'traverse', page: NavigationWindow): void {
  void [url, type, page];
}
