'use client';

import { WifiOff } from 'lucide-react';
import { useOfflineMode } from '@/context/OfflineModeContext';
import { useLocale } from '@/context/LocaleContext';

/** The small "Offline" badge in the header (Story 4.3.7, #363); nothing while online. */
export default function OfflineBadge() {
  const { state } = useOfflineMode();
  const { t } = useLocale();
  if (state === 'online') return null;
  return (
    <span
      data-testid="offline-badge"
      className="inline-flex min-h-tap items-center gap-1.5 rounded-control px-2 text-meta font-semibold text-fg-muted"
    >
      <WifiOff aria-hidden="true" className="size-4 shrink-0" />
      <span className="sr-only sm:not-sr-only">{t('offlineMode.badge')}</span>
    </span>
  );
}
