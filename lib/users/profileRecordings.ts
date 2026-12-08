import type { UserRecording } from "@/lib/actions/rehearsal";

/** One entry of Supabase Storage `createSignedUrls`. */
export interface SignedUrlResult {
  path: string | null;
  signedUrl: string | null;
  error?: string | null;
}

/** A recording listed on a singer profile (`/users/:id`). */
export interface ProfileRecording {
  id: string;
  user_id: string;
  recording_name: string;
  song_version_id: string;
  storage_path: string;
  song_id?: string;
  song_title?: string;
  created_at: string;
  /** Signed URL to play the file; null when the file could not be signed (missing file, no access). */
  audio_url: string | null;
  /** When `audio_url` stops working (epoch ms). */
  audio_url_expires_at?: number;
  /** The viewer's own take: it plays without a new access check. */
  is_owner?: boolean;
}

const STORAGE_PATH = "/storage/v1/";
/** Same-origin Supabase proxy (`app/supabase-api/[...path]/route.ts`), also used by the browser client. */
const BROWSER_PROXY = "/supabase-api";

/**
 * A URL signed on the server carries the server's Supabase address, which can be an internal
 * host the browser cannot reach (self-hosted Docker setups). Route it through the same-origin
 * proxy instead, like the browser client does. URLs without a storage path are left as they are.
 */
export function toBrowserStorageUrl(signedUrl: string): string {
  const at = signedUrl.indexOf(STORAGE_PATH);
  return at === -1 ? signedUrl : `${BROWSER_PROXY}${signedUrl.slice(at)}`;
}

/** Browser-playable signed URL per storage path. Paths that failed to sign are left out. */
export function signedUrlByPath(results: ReadonlyArray<SignedUrlResult> | null | undefined): Map<string, string> {
  const map = new Map<string, string>();
  for (const r of results ?? []) {
    if (r.path && r.signedUrl && !r.error) map.set(r.path, toBrowserStorageUrl(r.signedUrl));
  }
  return map;
}

/** The fields the shared audio player (`AudioProvider.handleTogglePlay`) reads. */
export function toPlayableRecording(rec: ProfileRecording): UserRecording {
  return {
    id: rec.id,
    user_id: rec.user_id,
    song_version_id: rec.song_version_id,
    recording_name: rec.recording_name,
    storage_path: rec.storage_path,
    created_at: rec.created_at,
    audioUrl: rec.audio_url ?? undefined,
    audioUrlExpiresAt: rec.audio_url_expires_at,
    is_owner: rec.is_owner,
  };
}
