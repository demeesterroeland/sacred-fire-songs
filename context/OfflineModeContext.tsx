'use client';

import { createContext, useContext } from 'react';

/** How this device reaches the server (Story 4.3.7, #363). */
export type ConnectionState = 'online' | 'offline' | 'server-unreachable';

export interface OfflineModeValue {
  state: ConnectionState;
  /** True for every state but `online`: the app only reads. */
  readOnly: boolean;
}

const OfflineModeContext = createContext<OfflineModeValue>({ state: 'online', readOnly: false });

export function OfflineModeProvider({ children }: { forced?: ConnectionState; children: React.ReactNode }) {
  return <OfflineModeContext.Provider value={{ state: 'online', readOnly: false }}>{children}</OfflineModeContext.Provider>;
}

export function useOfflineMode(): OfflineModeValue {
  return useContext(OfflineModeContext);
}
