'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => undefined;

/**
 * Renders its children in the browser only. The offline shell is one stored page for every address, so nothing in it
 * may depend on the address or the visitor before the browser takes over.
 */
export function AfterMount({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(never, () => true, () => false);
  return mounted ? children : null;
}
