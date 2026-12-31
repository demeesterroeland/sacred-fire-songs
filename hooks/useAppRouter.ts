'use client';

import { useRouter } from 'next/navigation';
import { useShellLibrary } from '@/context/ShellLibraryContext';

/**
 * `useRouter` for everything the offline shell also shows: the header, the search and the pages it can build from the
 * library on this device (Story 4.3.6, #362). There it moves without the server, elsewhere it is the Next.js router.
 */
export function useAppRouter(): ReturnType<typeof useRouter> {
  const router = useRouter();
  return useShellLibrary()?.router ?? router;
}
