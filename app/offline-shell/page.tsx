import type { Metadata } from 'next';
import { OfflineShell } from '@/components/offline/OfflineShell';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Stored by public/sw.js and shown at any address when the server gives no page (Story 4.3.5, #361). */
export default function OfflineShellPage() {
  return <OfflineShell />;
}
