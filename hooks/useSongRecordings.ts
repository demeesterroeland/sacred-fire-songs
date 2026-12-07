import { useQuery } from '@tanstack/react-query';
import { getUserRecordings } from '@/lib/actions/rehearsal';
import { refetchSongRecordingsOnReturn } from '@/lib/player/refreshOnReturn';

export function useSongRecordings(songVersionId?: string) {
  return useQuery({
    queryKey: ['song-recordings', songVersionId],
    queryFn: () => getUserRecordings(songVersionId!),
    enabled: !!songVersionId,
    refetchOnWindowFocus: refetchSongRecordingsOnReturn,
  });
}
