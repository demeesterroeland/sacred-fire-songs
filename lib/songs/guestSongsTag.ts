import { revalidateTag } from 'next/cache';

/** Cache tag of everything a guest gets from the cache: songs, versions, categories and the counts (#962). */
export const GUEST_SONGS_TAG = 'songs';

/** Safety net: an edit that bypasses the app (a catalogue import) shows up for guests after this long. */
export const GUEST_SONGS_REVALIDATE_SECONDS = 300;

/**
 * Call after a song, version, category or source changed: the next guest read goes to the database. Kept apart from
 * `guestSongs.ts` so a server action can import it without the cache setup of the list.
 */
export function invalidateGuestSongs(): void {
  revalidateTag(GUEST_SONGS_TAG, { expire: 0 });
}
