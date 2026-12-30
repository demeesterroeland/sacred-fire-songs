import { getPublicSongCounts } from '@/lib/songs/guestSongs';
import { guestError, guestJson } from '@/lib/songs/guestSongsResponse';

export const dynamic = 'force-dynamic';

/** The counts of public songs (all, with chords, with melody) for guests' browsers (#962), from the server cache. */
export async function GET(request: Request) {
  try {
    return guestJson(request, await getPublicSongCounts());
  } catch (error) {
    return guestError('GET /api/songs/public/counts', error);
  }
}
