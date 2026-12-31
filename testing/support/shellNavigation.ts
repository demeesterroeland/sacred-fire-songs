/**
 * `next/navigation` for tests of the offline shell (Story 4.3.6, #362): the address bar of the test browser is the only
 * truth, as in the shell, where Next.js follows `history.pushState`. Every way to the server throws.
 */
import { useMemo, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();

/** Reports every change of the address made with the history API; undo it with the returned function. */
export function followHistory(): () => void {
  const originals = { pushState: window.history.pushState, replaceState: window.history.replaceState };
  for (const method of ['pushState', 'replaceState'] as const) {
    window.history[method] = (...args) => {
      originals[method].apply(window.history, args);
      for (const listener of listeners) listener();
    };
  }
  return () => void Object.assign(window.history, originals);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const useAddress = <T,>(read: () => T) => useSyncExternalStore(subscribe, read, read);

const askServer = () => {
  throw new Error('The Next.js router asks the server');
};
const router = { push: askServer, replace: askServer, refresh: askServer, prefetch: askServer, back: askServer, forward: askServer };

export const shellNavigation = {
  usePathname: () => useAddress(() => window.location.pathname),
  useSearchParams: () => {
    const search = useAddress(() => window.location.search);
    return useMemo(() => new URLSearchParams(search), [search]);
  },
  useParams: () => ({}),
  useRouter: () => router,
  notFound: () => {
    throw new Error('notFound()');
  },
};
