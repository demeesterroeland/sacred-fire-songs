// components/providers/ServiceWorkerRegistrar.tsx
'use client';

import { useEffect } from 'react';

/** The build id in the address makes every deploy install a new worker with its own offline shell (#361). */
export default function ServiceWorkerRegistrar({ buildId }: { buildId: string | null }) {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register(buildId ? `/sw.js?build=${encodeURIComponent(buildId)}` : '/sw.js', { scope: '/' })
        .catch((err) => console.error('[SW] Registration failed:', err));
    }
  }, [buildId]);

  return null;
}
