'use client';

import { useLocale } from '@/context/LocaleContext';

export type OfflineMediaKind = 'youtube' | 'spotify' | 'soundcloud' | 'recordings';

const BRANDS: Record<Exclude<OfflineMediaKind, 'recordings'>, string> = {
  youtube: 'YouTube',
  spotify: 'Spotify',
  soundcloud: 'SoundCloud',
};

/**
 * Stands in for an embed or the recordings while offline (Story 4.3.7, #363): "Not available offline" instead of an
 * iframe or a spinner. The same card chrome as `MediaEmbeds`.
 */
export default function OfflineMediaNotice({ kind }: { kind: OfflineMediaKind }) {
  const { t } = useLocale();
  const title = kind === 'recordings' ? t('offlineMode.media.recordings') : BRANDS[kind];
  return (
    <div data-testid={`offline-media-${kind}`} className="bg-surface rounded-panel overflow-hidden border border-line">
      <div className="p-3 bg-surface-2 border-b border-line">
        <h3 className="text-meta font-semibold text-fg-muted">{title}</h3>
      </div>
      <p className="p-4 text-meta text-fg-muted">{t('offlineMode.notAvailable')}</p>
    </div>
  );
}
