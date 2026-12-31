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

let timer: ReturnType<typeof setTimeout> | undefined;

/** Called at the start of every navigation of the Next.js router (instrumentation-client.ts). */
export function watchNavigation(url: string, type: 'push' | 'replace' | 'traverse', page: NavigationWindow): void {
  clearTimeout(timer);
  // Back and forward have changed the address already and come from the router's memory.
  if (type === 'traverse') return;
  const from = page.currentUrl();
  const target = new URL(url, from);
  // A filter or version on the same page keeps showing what is there.
  if (target.origin !== new URL(from).origin || target.pathname === new URL(from).pathname) return;

  timer = setTimeout(async () => {
    // The router changes the address when the next page is there.
    const waiting = () => page.currentUrl() === from;
    if (waiting() && (await page.reportSilentServer(target.href)) && waiting()) page.open(target.href);
  }, SERVER_LIMIT_MS);
}

/** Asks the service worker of this page; false without one, or when it does not answer. */
function reportToServiceWorker(url: string): Promise<boolean> {
  const worker = navigator.serviceWorker?.controller;
  if (!worker) return Promise.resolve(false);
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = (event) => resolve(event.data === true);
    setTimeout(() => resolve(false), 2000);
    worker.postMessage({ type: 'server-silent', url }, [port2]);
  });
}

export const browserWindow: NavigationWindow = {
  currentUrl: () => window.location.href,
  reportSilentServer: reportToServiceWorker,
  open: (url) => window.location.assign(url),
};
