import { useQuery } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import { refetchSongRecordingsOnReturn } from '@/lib/player/refreshOnReturn';
import type { ProfileRecording } from '@/lib/users/profileRecordings';

/**
 * Story 4.6.11 (#849): the rows of a singer profile the viewer may still read. The server
 * rendered the list; returning to the tab asks which of them remain. Only this request is made
 * (no page reload), so audio keeps playing, and a failed request keeps the list.
 */
export function useReadableProfileRecordings(profileId: string, recordings: ProfileRecording[]): ProfileRecording[] {
  const { data } = useQuery({
    queryKey: ['profile-recording-ids', profileId],
    queryFn: async () => {
      const supabase = createClient();
      // A session that cannot be refreshed would ask as a guest and hide shared takes.
      const { error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw new Error('Could not load the recordings', { cause: sessionError });
      const { data: rows, error } = await supabase.from('user_recordings').select('id').eq('singer_profile_id', profileId);
      if (error || !rows) throw new Error('Could not load the recordings', { cause: error });
      return rows.map((r) => r.id as string);
    },
    initialData: () => recordings.map((r) => r.id),
    staleTime: Infinity,
    // The server list is the fresh one on every visit.
    gcTime: 0,
    refetchOnWindowFocus: refetchSongRecordingsOnReturn,
  });
  return recordings.filter((r) => data.includes(r.id));
}
