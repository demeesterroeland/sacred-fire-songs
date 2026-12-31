'use client';

import { HomeSongs } from '@/components/home/HomeSongs';
import { useLocale } from '@/context/LocaleContext';
import type { Song } from '@/lib/songUtils';

/**
 * Story 6.1.28 (G6.3, #412): the newest public songs as compact rows (the G1.2 SongCard),
 * so a first-time visitor can open a song without searching.
 */
export default function RecentlyAdded({ songs }: { songs: Song[] }) {
  const { t } = useLocale();
  return (
    <HomeSongs name="recently-added" heading={t('home.recent.heading')} allHref="/songs" allLabel={t('home.recent.viewAll')} songs={songs} />
  );
}
