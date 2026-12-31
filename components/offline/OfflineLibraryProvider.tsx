'use client';

import QueryProvider from '@/components/providers/QueryProvider';

export function OfflineLibraryProvider({ children }: { children: React.ReactNode; load?: (url: string) => void }) {
  return <QueryProvider>{children}</QueryProvider>;
}
