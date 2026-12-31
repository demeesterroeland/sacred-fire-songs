'use client';

/**
 * The pages of the offline shell (Story 4.3.6, #362): the components of the online app, with data from the library on
 * this device (`lib/offline/localQueries.ts`). Online the server reads some of that data while it builds the page, so
 * these views ask for it themselves.
 */
import { useQuery } from '@tanstack/react-query';
import SongDetailPage from '@/app/songs/[id]/page';
import SongsPageContent from '@/app/songs/SongsPageContent';
import { OfflineMessage } from '@/components/offline/OfflineMessage';
import { AppLink as Link } from '@/components/ui/app-link';
import { Button } from '@/components/ui/button';
import { ShellSongContext } from '@/context/ShellLibraryContext';
import { useLocale } from '@/context/LocaleContext';
import { LOCAL_KEYS } from '@/lib/offline/localQueries';
import type { StoredSong } from '@/lib/offline/libraryStore';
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

function OfflineSong({ id }: { id: string }) {
  const { t } = useLocale();
  // The same question as the song page asks: that one finds the answer ready.
  const song = useLocal<StoredSong | null>(SONG_KEYS.detail(id));
  return (
    <WhenRead query={song}>
      {(found) =>
        found ? (
          <ShellSongContext.Provider value={id}>
            <SongDetailPage />
          </ShellSongContext.Provider>
        ) : (
          <OfflineMessage title={t('offlineShell.songMissing.title')} description={t('offlineShell.songMissing.description')}>
            <Button asChild size="lg">
              <Link href="/songs">{t('offlineShell.onlineOnly.songs')}</Link>
            </Button>
          </OfflineMessage>
        )
      }
    </WhenRead>
  );
}

export function OfflineView(shown: Exclude<ShellView, { view: 'none' }>) {
  switch (shown.view) {
    case 'songs':
      return <OfflineSongs />;
    case 'song':
      // Another song starts afresh, like another address does online.
      return <OfflineSong key={shown.id} id={shown.id} />;
    default:
      return null;
  }
}
