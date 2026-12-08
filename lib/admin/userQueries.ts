import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  AdminUserSummary,
  AdminUserDetails,
  AdminUserContributionSong,
  AdminUserContributionVersion,
  AdminUserContributionPlaylist,
  AdminAuditEntry,
  UserRole,
  UserStatus,
} from './types';
import { countBy, isAdminRole } from './userOverview';

/**
 * Admin user queries with the Supabase client injected, so they run against
 * the server client (see serverQueries.ts) as well as test doubles in vitest
 * and Cucumber. Do not import from client components.
 */

// Structural subset of SupabaseClient used here; keeps test doubles simple.
export type AdminQueryClient = Pick<SupabaseClient, 'auth' | 'from'>;

const PROFILE_COLUMNS =
  'id, email, role, status, suspended_at, suspension_reason, full_name, avatar_url, created_at, last_seen_at, invited_at';

interface ProfileRow {
  id: string;
  email: string;
  role: UserRole;
  status?: UserStatus | null;
  suspended_at?: string | null;
  suspension_reason?: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  last_seen_at: string | null;
  invited_at: string | null;
}

/** A row without a status (older data, test doubles) counts as active. */
function statusOf(row: ProfileRow): UserStatus {
  return row.status === 'suspended' ? 'suspended' : 'active';
}

export interface AdminAccessResult {
  authorized: boolean;
  user: { id: string; email?: string } | null;
  profile: ProfileRow | null;
}

function logQueryError(scope: string, error: unknown) {
  if (error) console.error(`[${scope}]`, error);
}

/** Validates that the current session belongs to an administrator. */
export async function fetchAdminAccess(supabase: AdminQueryClient): Promise<AdminAccessResult> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { authorized: false, user: null, profile: null };
  }

  const { data: profile, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', user.id)
    .maybeSingle();
  logQueryError('fetchAdminAccess', error);

  const row = (profile as ProfileRow | null) ?? null;
  // A suspended admin is no admin (the database says the same: fn_is_admin() is false for them).
  return { authorized: isAdminRole(row?.role) && row?.status !== 'suspended', user, profile: row };
}

/**
 * Lists every registered user with contribution counts.
 * Returns null when the caller is not an admin.
 */
export async function fetchAdminUsersList(
  supabase: AdminQueryClient
): Promise<AdminUserSummary[] | null> {
  const { authorized } = await fetchAdminAccess(supabase);
  if (!authorized) return null;

  const { data: profiles, error: profilesError } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .order('created_at', { ascending: false });

  if (profilesError || !profiles) {
    logQueryError('fetchAdminUsersList:profiles', profilesError);
    return [];
  }

  const [songs, versions, playlists, deletions] = await Promise.all([
    supabase.from('compositions').select('owner_id'),
    supabase.from('song_versions').select('contributor_id'),
    supabase.from('playlists').select('owner_id, is_public'),
    supabase.from('account_deletions').select('user_id'),
  ]);
  logQueryError('fetchAdminUsersList:compositions', songs.error);
  logQueryError('fetchAdminUsersList:song_versions', versions.error);
  logQueryError('fetchAdminUsersList:playlists', playlists.error);
  logQueryError('fetchAdminUsersList:account_deletions', deletions.error);
  const beingDeleted = new Set(((deletions.data ?? []) as { user_id: string }[]).map((row) => row.user_id));

  type OwnerRow = { owner_id: string | null };
  type ContributorRow = { contributor_id: string | null };
  type PlaylistRow = { owner_id: string | null; is_public: boolean };

  const songsCount = countBy((songs.data ?? []) as OwnerRow[], 'owner_id');
  const versionsCount = countBy((versions.data ?? []) as ContributorRow[], 'contributor_id');
  const playlistRows = (playlists.data ?? []) as PlaylistRow[];
  const playlistsCount = countBy(playlistRows, 'owner_id');
  const publicPlaylistsCount = countBy(playlistRows, 'owner_id', (row) => row.is_public === true);

  return (profiles as ProfileRow[]).map((p) => ({
    id: p.id,
    email: p.email,
    role: p.role,
    status: statusOf(p),
    full_name: p.full_name,
    avatar_url: p.avatar_url,
    created_at: p.created_at,
    last_seen_at: p.last_seen_at,
    invited_at: p.invited_at,
    songs_count: songsCount.get(p.id) ?? 0,
    versions_count: versionsCount.get(p.id) ?? 0,
    playlists_count: playlistsCount.get(p.id) ?? 0,
    public_playlists_count: publicPlaylistsCount.get(p.id) ?? 0,
    deletion_planned: beingDeleted.has(p.id),
  }));
}

/**
 * Returns one user's profile and contributions (songs, versions, playlists).
 * Returns null when the caller is not an admin or the user does not exist.
 */
export async function fetchAdminUserDetails(
  supabase: AdminQueryClient,
  userId: string
): Promise<AdminUserDetails | null> {
  const { authorized } = await fetchAdminAccess(supabase);
  if (!authorized) return null;

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();

  if (profileError || !profile) {
    logQueryError('fetchAdminUserDetails:profile', profileError);
    return null;
  }

  const [songsResult, versionsResult, playlistsResult, deletionResult] = await Promise.all([
    supabase
      .from('compositions')
      .select('id, title, original_author, created_at')
      .eq('owner_id', userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('song_versions')
      .select('id, composition_id, version_name, created_at, compositions(title)')
      .eq('contributor_id', userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('playlists')
      .select('id, title, is_public, created_at')
      .eq('owner_id', userId)
      .order('created_at', { ascending: false }),
    supabase.from('account_deletions').select('delete_after, started_at').eq('user_id', userId).maybeSingle(),
  ]);
  logQueryError('fetchAdminUserDetails:compositions', songsResult.error);
  logQueryError('fetchAdminUserDetails:song_versions', versionsResult.error);
  logQueryError('fetchAdminUserDetails:playlists', playlistsResult.error);
  logQueryError('fetchAdminUserDetails:account_deletions', deletionResult.error);
  const deletion = deletionResult.data as { delete_after: string; started_at: string | null } | null;

  type SongRow = { id: string; title: string; original_author: string | null; created_at: string };
  type VersionRow = {
    id: string;
    composition_id: string;
    version_name: string | null;
    created_at: string;
    compositions: { title: string } | { title: string }[] | null;
  };

  const songs: AdminUserContributionSong[] = ((songsResult.data ?? []) as SongRow[]).map((s) => ({
    id: s.id,
    title: s.title,
    artist: s.original_author,
    created_at: s.created_at,
  }));

  const versions: AdminUserContributionVersion[] = ((versionsResult.data ?? []) as VersionRow[]).map(
    (v) => {
      const composition = Array.isArray(v.compositions) ? v.compositions[0] : v.compositions;
      return {
        id: v.id,
        song_id: v.composition_id,
        song_title: composition?.title ?? 'Untitled Song',
        name: v.version_name,
        created_at: v.created_at,
      };
    }
  );

  const playlists = (playlistsResult.data ?? []) as AdminUserContributionPlaylist[];

  const p = profile as ProfileRow;
  return {
    id: p.id,
    email: p.email,
    role: p.role,
    status: statusOf(p),
    suspended_at: p.suspended_at ?? null,
    suspension_reason: p.suspension_reason ?? null,
    deletion: deletion && { delete_after: deletion.delete_after, started: deletion.started_at !== null },
    full_name: p.full_name,
    avatar_url: p.avatar_url,
    created_at: p.created_at,
    last_seen_at: p.last_seen_at,
    invited_at: p.invited_at,
    contributions: { songs, versions, playlists },
  };
}

interface AuditRow {
  id: string;
  actor_id: string | null;
  action: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

/**
 * History of admin actions on one user (role changes, later suspensions), newest first.
 * Returns null when the caller is not an admin; RLS on admin_audit_log enforces the same.
 */
export async function fetchAdminUserAuditLog(
  supabase: AdminQueryClient,
  userId: string
): Promise<AdminAuditEntry[] | null> {
  const { authorized } = await fetchAdminAccess(supabase);
  if (!authorized) return null;

  const { data, error } = await supabase
    .from('admin_audit_log')
    .select('id, actor_id, action, details, created_at')
    .eq('target_user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error || !data) {
    logQueryError('fetchAdminUserAuditLog', error);
    return [];
  }

  const rows = data as AuditRow[];
  const actorIds = [...new Set(rows.map((r) => r.actor_id).filter((id): id is string => !!id))];
  const names = new Map<string, string>();
  if (actorIds.length > 0) {
    const { data: actors, error: actorsError } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .in('id', actorIds);
    logQueryError('fetchAdminUserAuditLog:actors', actorsError);
    for (const a of (actors ?? []) as Array<{ id: string; email: string; full_name: string | null }>) {
      names.set(a.id, a.full_name || a.email);
    }
  }

  return rows.map((r) => ({
    id: r.id,
    action: r.action,
    actor_id: r.actor_id,
    actor_name: r.actor_id ? (names.get(r.actor_id) ?? null) : null,
    details: r.details ?? {},
    created_at: r.created_at,
  }));
}
