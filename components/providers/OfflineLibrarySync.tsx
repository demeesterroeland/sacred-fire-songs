'use client';

import { useEffect } from 'react';
import { useUserPreferences } from '@/context/UserPreferencesContext';
import { useAuth, type AuthUser } from '@/hooks/useAuth';
import { librarySync } from '@/lib/offline/librarySync';

/** The page comes first: the copy is looked at when it has had time to load. */
export const START_DELAY_MS = 3000;

/**
 * Keeps the offline library of the signed-in user up to date (Story 4.3.4, #360): at the start of the app, when the
 * connection returns and when the app comes to the front. Wipes it when Offline Mode is off or the session is over.
 * In the root layout of the normal app, not in the offline shell. Shows nothing.
 */
export default function OfflineLibrarySync({ initialUser }: { initialUser: AuthUser | null }) {
  const { user } = useAuth(initialUser);
  const enabled = useUserPreferences().preferences.offlineLibrary;
  const id = user?.id;
  const displayName = user?.full_name ?? null;
  const role = user?.role ?? null;

  useEffect(() => {
    if (!id) {
      void librarySync.wipeIfSignedOut();
      return;
    }
    if (!enabled) {
      librarySync.wipe().catch((error) => console.error('[offline library] wipe failed', error));
      return;
    }
    const owner = { id, displayName, role };
    const refresh = () => {
      if (!navigator.onLine || document.visibilityState === 'hidden') return;
      void librarySync.refreshIfStale(owner);
    };

    void librarySync.claim(owner);
    const start = setTimeout(refresh, START_DELAY_MS);
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(start);
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [id, displayName, role, enabled]);

  return null;
}
