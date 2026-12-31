'use client';

import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useOfflineMode } from '@/context/OfflineModeContext';
import { useLocale } from '@/context/LocaleContext';
import { LOCALE_DATE_TAGS } from '@/lib/i18n';

/** When the saved library was completed, or null without a complete copy (or when the copy cannot be read). */
async function readSavedAt(): Promise<string | null> {
  try {
    // Imported here: the library store is not meant for online pages.
    const { openStoredLibrary } = await import('@/lib/offline/libraryStore');
    const library = await openStoredLibrary();
    if (!library) return null;
    try {
      return (await library.getMeta()).syncedAt;
    } finally {
      library.close();
    }
  } catch {
    return null;
  }
}

/**
 * "Offline · library saved <time>" (Story 4.3.7, #363), or, when the network is there but the server is not,
 * "No connection to the server, you see your saved songs". Nothing while online. Sticks to the top of the page.
 */
export default function OfflineBanner() {
  const { state } = useOfflineMode();
  const { t, locale } = useLocale();
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    if (state !== 'offline') return;
    let cancelled = false;
    void readSavedAt().then((value) => {
      if (!cancelled) setSavedAt(value);
    });
    return () => {
      cancelled = true;
    };
  }, [state]);

  if (state === 'online') return null;

  let text: string;
  if (state === 'server-unreachable') {
    text = t('offlineMode.banner.serverUnreachable');
  } else if (savedAt) {
    const time = new Intl.DateTimeFormat(LOCALE_DATE_TAGS[locale], { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(savedAt));
    text = t('offlineMode.banner.offlineSaved', { time });
  } else {
    text = t('offlineMode.banner.offline');
  }

  return (
    <div
      role="status"
      data-testid="offline-banner"
      className="sticky top-0 z-40 flex items-center gap-2 border-b border-line bg-surface-2 px-4 py-1.5 text-meta text-fg-muted"
    >
      <WifiOff aria-hidden="true" className="size-4 shrink-0" />
      <span>{text}</span>
    </div>
  );
}
