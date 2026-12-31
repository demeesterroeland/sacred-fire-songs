'use client';

import { useEffect } from 'react';
import { updateLastSeen } from '@/app/actions/updateLastSeen';
import { useOfflineMode } from '@/context/OfflineModeContext';

/** A silent write: skipped offline, done once the connection is back (Story 4.3.7, #363). */
export default function UpdateLastSeen() {
  const { readOnly } = useOfflineMode();
  useEffect(() => {
    if (readOnly) return;
    updateLastSeen();
  }, [readOnly]);
  return null;
}
