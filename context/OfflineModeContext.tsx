'use client';

import { createContext, useContext, useMemo, useSyncExternalStore } from 'react';

/**
 * How this device reaches the server (Story 4.3.7, #363).
 * - `online`: normal.
 * - `offline`: the browser says there is no network.
 * - `server-unreachable`: the network is there, the server is not (only in the offline shell).
 */
export type ConnectionState = 'online' | 'offline' | 'server-unreachable';

export interface OfflineModeValue {
  state: ConnectionState;
  /** True for every state but `online`: the app only reads. */
  readOnly: boolean;
}

const ONLINE: OfflineModeValue = { state: 'online', readOnly: false };

const OfflineModeContext = createContext<OfflineModeValue>(ONLINE);

export const valueFor = (state: ConnectionState): OfflineModeValue => ({ state, readOnly: state !== 'online' });

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

const browserState = (): ConnectionState => (navigator.onLine ? 'online' : 'offline');
/** The server cannot know; it renders as online and the browser's own answer replaces it after hydration. */
const serverState = (): ConnectionState => 'online';

/**
 * Provides the connection state. In the normal app only `navigator.onLine` and the `online` / `offline` events drive
 * it; a server that cannot be reached is not detected here. The service worker shows the offline shell only when the
 * server gave no usable answer, so with `shell` a connected device is `server-unreachable`. Tests use `forced`.
 */
export function OfflineModeProvider({ shell = false, forced, children }: {
  shell?: boolean;
  forced?: ConnectionState;
  children: React.ReactNode;
}) {
  // React uses the server snapshot while it hydrates, so an offline device never causes a hydration mismatch.
  const browser = useSyncExternalStore(subscribe, browserState, serverState);
  const state = forced ?? (shell && browser === 'online' ? 'server-unreachable' : browser);
  const value = useMemo(() => valueFor(state), [state]);
  return <OfflineModeContext.Provider value={value}>{children}</OfflineModeContext.Provider>;
}

export function useOfflineMode(): OfflineModeValue {
  return useContext(OfflineModeContext);
}
