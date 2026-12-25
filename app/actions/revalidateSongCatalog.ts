'use server';

import { createClient } from '@/lib/supabase/server';
import { invalidateGuestSongs } from '@/lib/songs/guestSongsTag';

/**
 * #962: the song list that guests see is cached on the server. A song, version or category edit made in the browser
 * calls this, so guests get the new data at once instead of after the cache's time to live. Signed-in people only: a
 * bot must not be able to keep the cache empty.
 */
export async function revalidateSongCatalog(): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false };
  invalidateGuestSongs();
  return { ok: true };
}
