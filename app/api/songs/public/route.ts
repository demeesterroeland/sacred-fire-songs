import { getGuestSongs } from '@/lib/songs/guestSongs';
import { guestError, guestJson } from '@/lib/songs/guestSongsResponse';

// Reads the request's cookies (to tell a guest from a session), so never pre-rendered at build time.
export const dynamic = 'force-dynamic';

/** The public song list for guests' browsers (#962): one cached read on the server, not one database read per visitor. */
export async function GET(request: Request) {
  try {
    return guestJson(request, await getGuestSongs());
  } catch (error) {
    return guestError('GET /api/songs/public', error);
  }
}
