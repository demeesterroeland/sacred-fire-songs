import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { SONG_KEYS } from '@/lib/songs/queryKeys';
import { fetchFavoriteSongIds } from '@/lib/playlists/favorites';

export function useFavoritesQuery(userId?: string) {
  const { data: favoriteIds = new Set<string>() } = useQuery({
    queryKey: SONG_KEYS.favorites(userId),
    queryFn: async () => {
      if (!userId) return new Set<string>();
      return fetchFavoriteSongIds(createClient(), userId);
    },
    enabled: !!userId,
    staleTime: 60_000,
  });

  return { favoriteIds };
}
