import type { TranslationKey } from '@/lib/i18n';

/** Story 3.6.8 (#675): written by `fn_link_credited_recordings` when a credited singer's address is confirmed. */
export const CREDITED_SINGER_LINKED = 'credited_singer_linked';

/** What the database puts on the notification: the name the owner typed and how many takes were linked. */
export interface CreditedSingerMetadata {
  singer_name?: string;
  recording_count?: number;
}

/** The bell item's translation key and parameters (one take, or several of the same owner). */
export function creditedSingerNotificationText(
  metadata: CreditedSingerMetadata,
  unnamed: string
): { key: TranslationKey; params: Record<string, string | number> } {
  const singer = metadata.singer_name?.trim() || unnamed;
  const count = metadata.recording_count ?? 1;
  return count > 1
    ? { key: 'notifications.creditedSingerLinkedMany', params: { singer, count } }
    : { key: 'notifications.creditedSingerLinked', params: { singer } };
}
