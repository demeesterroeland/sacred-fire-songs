'use client';

import { useEffect, useMemo, useState } from 'react';
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import QueryProvider from '@/components/providers/QueryProvider';
import { ShellLibraryProvider } from '@/context/ShellLibraryContext';
import type { AuthUser, UserRole } from '@/hooks/useAuth';
import { openStoredLibrary, type OfflineLibrary } from '@/lib/offline/libraryStore';
import { createLocalQueryClient } from '@/lib/offline/localQueries';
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
 * navigation from the library on this device, and never asks the server. Without a library it changes nothing.
 *
 * Renders nothing before the library is looked at, so the stored page is the same for every visitor and address.
 */
export function OfflineLibraryProvider({ load = loadPage, children }: { load?: (url: string) => void; children: React.ReactNode }) {
  const [opened, setOpened] = useState<Opened | null | undefined>(undefined);

  useEffect(() => {
    let gone = false;
    let mine: Opened | null = null;
    openLibraryHere()
      .catch((error) => {
        console.warn('[offline library]', error);
        return null;
      })
      .then((result) => {
        if (gone) {
          result?.library.close();
          return;
        }
        mine = result;
        setOpened(result);
      });
    return () => {
      gone = true;
      mine?.library.close();
    };
  }, []);

  const shell = useMemo(
    () => (opened ? { user: opened.user, router: createShellRouter(load), leave: () => setOpened(null) } : null),
    [opened, load]
  );

  if (opened === undefined) return null;
  if (!opened) return <QueryProvider>{children}</QueryProvider>;
  return (
    <ShellLibraryProvider value={shell}>
      <QueryClientProvider client={opened.queries}>{children}</QueryClientProvider>
    </ShellLibraryProvider>
  );
}
