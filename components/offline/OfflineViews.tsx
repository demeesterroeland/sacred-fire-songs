'use client';

/**
 * The pages of the offline shell (Story 4.3.6, #362): the components of the online app, with data from the library on
 * this device (`lib/offline/localQueries.ts`). Online the server reads some of that data while it builds the page, so
 * these views ask for it themselves.
 */
import { useQuery } from '@tanstack/react-query';
import SongsPageContent from '@/app/songs/SongsPageContent';
import { OfflineMessage } from '@/components/offline/OfflineMessage';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/context/LocaleContext';
import { LOCAL_KEYS } from '@/lib/offline/localQueries';
import type { ShellView } from '@/lib/offline/shellView';
import { SONG_KEYS } from '@/lib/songs/queryKeys';
import type { Song } from '@/lib/songUtils';

const useLocal = <T,>(queryKey: readonly unknown[]) => useQuery<T>({ queryKey });

type Loaded<T> = { data: T | undefined; isError: boolean };

/** Nothing while the library is read (a moment), and a way out when that fails. */
function WhenRead<T>({ query, children }: { query: Loaded<T>; children: (data: T) => React.ReactNode }) {
  const { t } = useLocale();
  if (query.isError) {
    return (
      <OfflineMessage title={t('unavailable.title')} description={t('unavailable.description')}>
        <Button size="lg" onClick={() => window.location.reload()}>
          {t('offline.retry')}
        </Button>
      </OfflineMessage>
    );
  }
  return query.data === undefined ? null : children(query.data);
}

function OfflineSongs() {
  const songs = useLocal<Song[]>(SONG_KEYS.list());
  const viewed = useLocal<Song[]>(LOCAL_KEYS.recentlyViewed());
  return (
    <WhenRead query={songs}>
      {(list) => (
        <SongsPageContent initialSongs={list} initialTaxonomy={[]} initialViewedSongIds={viewed.data?.map((song) => song.id)} />
      )}
    </WhenRead>
  );
}

export function OfflineView(shown: Exclude<ShellView, { view: 'none' }>) {
  switch (shown.view) {
    case 'songs':
      return <OfflineSongs />;
    default:
      return null;
  }
}
