import type { TranslationKey } from '@/lib/i18n';

/** Story 4.6.10 (#848): written by the database when a recording is linked to the reader as its singer. */
export const ADDED_AS_SINGER = 'added_as_singer';

/** Who added them, on how many recordings, and the song when it is one they may open. */
export interface AddedAsSingerMetadata {
  actor_name?: string;
  recording_count?: number;
  song_title?: string;
}

/** The bell item's translation key and parameters. */
export function addedAsSingerNotificationText(
  metadata: AddedAsSingerMetadata,
  unnamed: string
): { key: TranslationKey; params: Record<string, string | number> } {
  const actor = metadata.actor_name?.trim() || unnamed;
  const count = metadata.recording_count ?? 1;
  const song = metadata.song_title?.trim();
  if (count > 1) {
    return song
      ? { key: 'notifications.addedAsSingerManySong', params: { actor, count, song } }
      : { key: 'notifications.addedAsSingerMany', params: { actor, count } };
  }
  return song
    ? { key: 'notifications.addedAsSingerSong', params: { actor, song } }
    : { key: 'notifications.addedAsSinger', params: { actor } };
}
