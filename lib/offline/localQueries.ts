import { QueryClient } from '@tanstack/react-query';
import type { OfflineLibrary } from './libraryStore';

export const LOCAL_KEYS = {
  recentlyViewed: () => ['offline', 'recently-viewed'] as const,
  playlists: () => ['offline', 'playlists'] as const,
  playlist: (id: string) => ['offline', 'playlist', id] as const,
} as const;

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- red
export function createLocalQueryClient(_library: OfflineLibrary, _user: { id: string; role: string }): QueryClient {
  return new QueryClient();
}
