'use client';

import { createContext, useContext } from 'react';
import type { useRouter } from 'next/navigation';
import type { AuthUser } from '@/hooks/useAuth';

/** The library this device shows while the server gives no pages (Story 4.3.6, #362). */
export interface ShellLibrary {
  /** Whose library it is, as the last sync knew them: without a server the session says nothing certain. */
  user: AuthUser;
  /** Changes the address without asking the server. */
  router: ReturnType<typeof useRouter>;
  /** The user signed out and the library is gone. */
  leave: () => void;
}

const ShellLibraryContext = createContext<ShellLibrary | null>(null);
export const ShellLibraryProvider = ShellLibraryContext.Provider;

/** The song the offline shell shows: its route has no `[id]`, so the song page cannot read it from there. */
export const ShellSongContext = createContext<string | undefined>(undefined);

/** Null on every normal page, and in the shell of a device without a library. */
export const useShellLibrary = () => useContext(ShellLibraryContext);
