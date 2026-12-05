/** Mirrors the `user_role` enum in the database. `expert` is the seeded musician account role. */
export type UserRole = 'admin' | 'gatekeeper' | 'expert' | 'musician' | 'member';

export interface AdminUserSummary {
  id: string;
  email: string;
  role: UserRole;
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

/** Roles an admin can assign (Story 3.6.4) or invite with (Story 3.6.2). `expert` is a live role (Musician/Expert); only the legacy `musician` is not assignable. */
export const ASSIGNABLE_ROLES = ['member', 'expert', 'gatekeeper', 'admin'] as const satisfies readonly UserRole[];
