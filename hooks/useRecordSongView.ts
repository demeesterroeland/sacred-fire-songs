'use client';

import { useEffect } from 'react';
import { recordSongView } from '@/app/actions/recordSongView';
import { useOfflineMode } from '@/context/OfflineModeContext';

/**
 * Records that the member opened a song, for "Recently viewed" (a silent write). Offline it is skipped; the effect
 * runs again when the connection is back (Story 4.3.7, #363).
 */
export function useRecordSongView(songId: string | undefined, signedIn: boolean) {
  const { readOnly } = useOfflineMode();
  useEffect(() => {
    if (readOnly) return;
    if (songId && signedIn) {
      recordSongView(songId);
    }
  }, [songId, signedIn, readOnly]);
}
