import type { useRouter } from 'next/navigation';
import { resolveShellView } from './shellView';

/** A new page starts at its top; from `lg` the main column scrolls, below that the window. */
function toTop() {
  for (const element of [document.documentElement, document.querySelector('main')]) if (element) element.scrollTop = 0;
}

/**
 * The router of the offline shell (Story 4.3.6, #362). The Next.js router asks the server for every address, also for
 * another filter; here only the address changes, which the shell and `useSearchParams` follow. A page that is not on
 * this device is loaded from the server when there is a connection.
 */
export function createShellRouter(load: (url: string) => void): ReturnType<typeof useRouter> {
  const go = (method: 'pushState' | 'replaceState') => (href: string) => {
    const url = new URL(href, window.location.href);
    if (navigator.onLine && resolveShellView(url.pathname).view === 'none') {
      load(url.href);
      return;
    }
    const samePage = url.pathname === window.location.pathname;
    window.history[method](null, '', url.href);
    if (!samePage) toTop();
  };
  const router: Partial<ReturnType<typeof useRouter>> = {
    push: go('pushState'),
    replace: go('replaceState'),
    back: () => window.history.back(),
    forward: () => window.history.forward(),
    refresh: () => undefined,
    prefetch: () => undefined,
  };
  return router as ReturnType<typeof useRouter>;
}
