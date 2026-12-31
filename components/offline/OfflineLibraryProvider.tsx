'use client';

import { useEffect, useMemo, useState } from 'react';
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { ShellLibraryProvider } from '@/context/ShellLibraryContext';
import type { AuthUser, UserRole } from '@/hooks/useAuth';
import { openStoredLibrary, type OfflineLibrary } from '@/lib/offline/libraryStore';
import { createLocalQueryClient, createSilentQueryClient } from '@/lib/offline/localQueries';
import { createShellRouter } from '@/lib/offline/shellRouter';

interface Opened {
  library: OfflineLibrary;
  user: AuthUser;
  queries: QueryClient;
}

async function openLibraryHere(): Promise<Opened | null> {
  const library = await openStoredLibrary();
  if (!library) return null;
  try {
    const meta = await library.getMeta();
    const user = {
      id: meta.ownerUserId,
      role: (meta.role ?? 'member') as UserRole,
      full_name: meta.displayName ?? undefined,
    };
    return { library, user, queries: createLocalQueryClient(library, user) };
  } catch (error) {
    library.close();
    throw error;
  }
}

const loadPage = (url: string) => window.location.assign(url);

/**
 * In the offline shell, in place of `QueryProvider` (Story 4.3.6, #362): everything below it gets its user, data and
 * navigation from the library on this device, and never asks the server. Without a library there is no user
 * and no data.
 *
 * Renders nothing before the library is looked at, so the stored page is the same for every visitor and address.
 */
export function OfflineLibraryProvider({ load = loadPage, children }: { load?: (url: string) => void; children: React.ReactNode }) {
  const [opened, setOpened] = useState<Opened | null | undefined>(undefined);
  const [silent] = useState(createSilentQueryClient);

  useEffect(() => {
    let gone = false;
    openLibraryHere()
      .catch((error) => {
        console.warn('[offline library]', error);
        return null;
      })
      .then((result) => {
        if (gone) result?.library.close();
        else setOpened(result);
      });
    return () => {
      gone = true;
    };
  }, []);

  // Closes it after signing out in the shell and when the page goes away.
  useEffect(() => () => opened?.library.close(), [opened]);

  const shell = useMemo(
    () => (opened ? { user: opened.user, router: createShellRouter(load), leave: () => setOpened(null) } : null),
    [opened, load]
  );

  if (opened === undefined) return null;
  if (!opened) return <QueryClientProvider client={silent}>{children}</QueryClientProvider>;
  return (
    <ShellLibraryProvider value={shell}>
      <QueryClientProvider client={opened.queries}>{children}</QueryClientProvider>
    </ShellLibraryProvider>
  );
}
