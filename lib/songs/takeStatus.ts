import type { UserRecording } from "@/lib/actions/rehearsal";

/**
 * Story 6.1.16 / G4.3 (#400): the status of a take row as words, not tooltips.
 * `public` and `shared` (with the number of people) describe who can hear the take,
 * `verified`, `pending` and `unlinked` describe its singer.
 */
export type TakeStatusKind = "public" | "shared" | "verified" | "pending" | "unlinked";

export interface TakeStatusPill {
  kind: TakeStatusKind;
  /** Number of people a take is shared with (kind `shared` only). */
  count?: number;
}

export type TakeStatusInput = Pick<
  UserRecording,
  "is_owner" | "is_public" | "is_shared" | "shared_with" | "singer_profile_id" | "singer_profile" | "singer_name" | "singer_invited"
>;

/**
 * Pills in display order: visibility first, then singer. Private is the default and gets
 * no pill. Only the owner knows who a take is shared with, so a take of someone else
 * never shows a share count (its row already says "Shared by …").
 * An attribution to a singer who has no linked profile yet is the owner's to-do, so only the
 * owner sees it: "Pending invite" once an invitation was really sent to the take's address
 * (`singer_invited`, Story 3.6.7, #674), otherwise "Singer has no account" (a name only, an address
 * nobody was invited at, or an invitation that was not sent). A take with a `singer_profile_id` is
 * linked to an account and never gets that label, also when the profile itself could not be read
 * (Story 4.6.9, #846).
 */
export function takeStatusPills(rec: TakeStatusInput): TakeStatusPill[] {
  const pills: TakeStatusPill[] = [];
  if (rec.is_public) pills.push({ kind: "public" });
  const shareCount = rec.is_owner === false ? 0 : (rec.shared_with?.length ?? 0);
  if (shareCount > 0) pills.push({ kind: "shared", count: shareCount });
  if (rec.singer_profile_id) {
    if (rec.singer_profile?.is_musician) pills.push({ kind: "verified" });
  } else if (rec.singer_name && rec.is_owner !== false) {
    pills.push({ kind: rec.singer_invited ? "pending" : "unlinked" });
  }
  return pills;
}
