'use client';

import { useLocale } from '@/context/LocaleContext';
import type { SongCounts } from '@/lib/library/summary';

export function SongCountSubtitle({ counts, emptyLabel }: { counts: SongCounts; emptyLabel: string }) {
    const { t } = useLocale();
    if (counts.total === 0) return <span className="text-caption text-fg-muted">{emptyLabel}</span>;
    return (
        <span className="text-caption text-fg-muted whitespace-nowrap">
            {counts.total === 1 ? t('playlists.songCountSingle') : t('playlists.songCount', { count: counts.total })}
            {' · '}
            <span>{t('playlists.countPublic', { count: counts.public })}</span>
            {' · '}
            <span>{t('playlists.countDraft', { count: counts.draft })}</span>
        </span>
    );
}
