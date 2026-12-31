'use client';

import { useOfflineMode } from '@/context/OfflineModeContext';
import { useLocale } from '@/context/LocaleContext';

export interface OfflineReadOnly {
  /** True while the app only reads: offline, or no connection to the server. */
  readOnly: boolean;
  /** "Not available offline" in the user's language while read-only, else undefined: for `title` and `aria-label`. */
  hint: string | undefined;
}

/**
 * Every write entry point (a button, a form, a hook that saves) asks this before it does anything, shows itself
 * greyed out with the hint while `readOnly` and does nothing then (Story 4.3.7, #363). The list of entry points is
 * `lib/offline/writeEntryPoints.ts`.
 */
export function useOfflineReadOnly(): OfflineReadOnly {
  const { readOnly } = useOfflineMode();
  const { t } = useLocale();
  return { readOnly, hint: readOnly ? t('offlineMode.notAvailable') : undefined };
}
