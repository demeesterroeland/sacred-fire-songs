'use client';

import { useEffect } from 'react';
import { recordSongView } from '@/app/actions/recordSongView';

/** Records that the member opened a song, for "Recently viewed" (a silent write). */
export function useRecordSongView(songId: string | undefined, signedIn: boolean) {
  useEffect(() => {
    if (songId && signedIn) {
      recordSongView(songId);
    }
  }, [songId, signedIn]);
}
