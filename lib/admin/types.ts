/** Mirrors the `user_role` enum in the database. `expert` is the seeded musician account role. */
export type UserRole = 'admin' | 'gatekeeper' | 'expert' | 'musician' | 'member';

/** Mirrors `profiles.status` (Story 3.6.3): a suspended user cannot sign in; their content stays. */
export type UserStatus = 'active' | 'suspended';

export interface AdminUserSummary {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  last_seen_at: string | null;
  /** Set when an admin invited or created the account; with no `last_seen_at` the status is "Invited". */
  invited_at?: string | null;
  songs_count: number;
  versions_count: number;
  playlists_count: number;
  public_playlists_count: number;
  /** The account is blocked and waits to be deleted (Story 3.6.14). */
  deletion_planned?: boolean;
}

export interface AdminUserContributionSong {
  id: string;
  title: string;
  artist: string | null;
  created_at: string;
}

export interface AdminUserContributionVersion {
  id: string;
  song_id: string;
  song_title: string;
  name: string | null;
  created_at: string;
}

export interface AdminUserContributionPlaylist {
  id: string;
  title: string;
  is_public: boolean;
  created_at: string;
}

export interface AdminUserDetails {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  suspended_at: string | null;
  suspension_reason: string | null;
  /** Set while the account waits to be deleted (Story 3.6.14). `started`: it can no longer be undone. */
  deletion?: { delete_after: string; started: boolean } | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  last_seen_at: string | null;
  /** Set when an admin invited or created the account; with no `last_seen_at` the status is "Invited". */
  invited_at?: string | null;
  contributions: {
    songs: AdminUserContributionSong[];
    versions: AdminUserContributionVersion[];
    playlists: AdminUserContributionPlaylist[];
  };
}

/** Roles an admin can assign (Story 3.6.4) or invite with (Story 3.6.2). `expert` is shown as Expert; only the legacy `musician` is not assignable. */
export const ASSIGNABLE_ROLES = ['member', 'expert', 'gatekeeper', 'admin'] as const satisfies readonly UserRole[];

/** One row of `admin_audit_log` shown on the user detail page (newest first). */
export interface AdminAuditEntry {
  id: string;
  /** `role_changed` (Story 3.6.4); `user_suspended` / `user_reactivated` (Story 3.6.3); `user_invited` / `user_created` (Story 3.6.2); `otp_regenerated` (Story 3.6.11); `user_invite_resent` (Story 3.6.9); `singer_invitation_address_viewed` (Story 3.6.13); `account_deletion_requested` / `account_deletion_cancelled` (Story 3.6.14). */
  action: string;
  actor_id: string | null;
  /** Display name of the admin who made the change; null once that account is gone. */
  actor_name: string | null;
  details: Record<string, unknown>;
  created_at: string;
}
