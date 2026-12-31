'use client';

import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useLocale } from '@/context/LocaleContext';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import { createClient } from '@/lib/supabase/client';
import { SONG_KEYS } from '@/lib/songs/queryKeys';
import { notifySongCatalogChanged } from '@/lib/songs/notifyCatalogChanged';

/**
 * Handles song deletion from any page.
 * Owns: supabase delete, ['songs'] cache invalidation, router refresh, optional redirect.
 * Usage: const { isDeleting, deleteSong } = useDeleteSong();
 */
export function useDeleteSong() {
    const [isDeleting, setIsDeleting] = useState(false);
    const queryClient = useQueryClient();
    const router = useRouter();
    const { t } = useLocale();
    const { readOnly } = useOfflineReadOnly();

    const deleteSong = async (id: string, options?: { redirectTo?: string }): Promise<boolean> => {
        if (readOnly) return false; // offline: nothing is deleted (#363)
        setIsDeleting(true);
        const supabase = createClient();
        const { error } = await supabase.from('compositions').delete().eq('id', id);

        if (error) {
            toast.error(t('song.delete.failed'));
            setIsDeleting(false);
            return false;
        }

        // The cached guest list still holds the song (#962)
        await notifySongCatalogChanged();
        // Invalidate all song lists so every page refetches
        await queryClient.invalidateQueries({ queryKey: SONG_KEYS.all() });
        // Bust the global filter counts (chords/melody/mine/songbooks/languages may have changed)
        queryClient.invalidateQueries({ queryKey: SONG_KEYS.allGlobalFilterCounts() });
        queryClient.invalidateQueries({ queryKey: SONG_KEYS.allGlobalBrowseCounts() });
        router.refresh(); // also bust Next.js Router Cache for Server Components

        if (options?.redirectTo) {
            router.push(options.redirectTo);
        }

        setIsDeleting(false);
        return true;
    };

    return { isDeleting, deleteSong };
}
