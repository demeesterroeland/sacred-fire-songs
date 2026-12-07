import { createClient } from "@/lib/supabase/server";
import { signedUrlByPath, type ProfileRecording } from "@/lib/users/profileRecordings";
import { toProfileRole } from "@/lib/users/roleBadge";
import type { UserRole } from "@/lib/admin/types";
import { isUuid } from "@/lib/validation/uuid";
import { linkSeconds } from "@/lib/player/recordingAccess";

export type AttributedRecordingSummary = ProfileRecording;

export interface MusicianProfileData {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  is_musician: boolean;
  /** The user's role for the profile badge (Story 6.1.38); "member" when unknown. */
  role: UserRole;
  attributed_recordings: AttributedRecordingSummary[];
}

export async function fetchMusicianProfile(userId: string): Promise<MusicianProfileData | null> {
  if (!isUuid(userId)) return null;
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    // The public view: name, avatar, musician flag and role; never the e-mail address.
    .from("public_profiles")
    .select("id, full_name, avatar_url, is_musician, role")
    .eq("id", userId)
    .maybeSingle();

  if (error || !profile) return null;

  // Fetch recordings attributed to this singer (filtered by RLS)
  const { data: recordings } = await supabase
    .from("user_recordings")
    .select("id, user_id, recording_name, song_version_id, storage_path, created_at, song_versions(composition_id, compositions(title))")
    .eq("singer_profile_id", userId)
    .order("created_at", { ascending: false });

  type DbRecordingRow = {
    id: string;
    user_id: string;
    recording_name: string;
    song_version_id: string;
    storage_path: string;
    created_at: string;
    song_versions?: {
      composition_id?: string;
      compositions?: {
        title?: string;
      } | null;
    } | null;
  };

  const rawRows = (recordings || []) as unknown as DbRecordingRow[];

  const { data: { user } } = await supabase.auth.getUser();
  const isOwn = (r: DbRecordingRow) => !!user && r.user_id === user.id;

  // Signed with the viewer's session, so the storage read policy decides (own, public, shared).
  // Links to the takes of others are short-lived; playing one asks again (#849).
  const urls = new Map<string, { url: string; expiresAt: number }>();
  for (const own of [true, false]) {
    const paths = rawRows.filter((r) => isOwn(r) === own && r.storage_path).map((r) => r.storage_path);
    if (paths.length === 0) continue;
    const seconds = linkSeconds(own);
    const expiresAt = Date.now() + seconds * 1000;
    const { data: signed } = await supabase.storage.from("rehearsals").createSignedUrls(paths, seconds);
    for (const [path, url] of signedUrlByPath(signed)) urls.set(path, { url, expiresAt });
  }

  const attributedRecordings: AttributedRecordingSummary[] = rawRows.map((r) => ({
    id: r.id,
    user_id: r.user_id,
    recording_name: r.recording_name,
    song_version_id: r.song_version_id,
    storage_path: r.storage_path,
    audio_url: urls.get(r.storage_path)?.url ?? null,
    audio_url_expires_at: urls.get(r.storage_path)?.expiresAt,
    is_owner: isOwn(r),
    song_id: r.song_versions?.composition_id,
    song_title: r.song_versions?.compositions?.title,
    created_at: r.created_at,
  }));

  return {
    id: profile.id,
    full_name: profile.full_name,
    avatar_url: profile.avatar_url,
    is_musician: !!profile.is_musician,
    role: toProfileRole(profile.role),
    attributed_recordings: attributedRecordings,
  };
}
