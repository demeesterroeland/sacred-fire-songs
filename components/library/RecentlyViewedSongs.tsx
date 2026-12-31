'use client';

import { Clock } from 'lucide-react';
import { AppLink as Link } from '@/components/ui/app-link';
import { ListRow } from '@/components/ui/list-row';
import { LibrarySubpageHeading } from '@/components/library/LibrarySubpageHeading';
import { useLocale } from '@/context/LocaleContext';
import { songRowMeta } from '@/lib/songs/songMeta';
import type { Song } from '@/lib/songUtils';

/** The History tab, online and from the library on this device (Story 4.3.6, #362). */
export function RecentlyViewedSongs({ songs }: { songs: Pick<Song, 'id' | 'title' | 'author'>[] }) {
    const { t } = useLocale();
    return (
        <div>
            <LibrarySubpageHeading icon={Clock} title={t('library.tabs.history')} count={songs.length} />

            {songs.length === 0 ? (
                <p className="text-meta text-fg-muted italic py-8 text-center">
                    {t('recentlyViewed.emptyWithAction')}
                </p>
            ) : (
                <div className="border-t border-line" data-testid="song-rows">
                  {songs.map((song) => (
                    <ListRow
                      key={song.id}
                      asChild
                      title={song.title}
                      meta={songRowMeta(song.author, [], t)}
                      className="ps-4 pe-1"
                    >
                      <Link href={`/songs/${song.id}`} data-testid="song-row" />
                    </ListRow>
                  ))}
                </div>
            )}
        </div>
    );
}
