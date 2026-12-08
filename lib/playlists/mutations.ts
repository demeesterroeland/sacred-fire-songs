/**
 * Playlist writes for a given Supabase session: the one write path of the Server Actions (browser session) and the
 * MCP library tools (token session, Story 8.1.7, #713). Row-level security decides whether a write is allowed; input
 * is validated by the callers with `lib/validation/schemas.ts`.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { toIsPublic } from './visibility';

export type NewPlaylist = { ownerId: string; title: string; isPublic: boolean; description?: string | null };

export async function insertPlaylist(supabase: SupabaseClient, { ownerId, title, isPublic, description }: NewPlaylist) {
  return supabase
    .from('playlists')
    .insert({
      owner_id: ownerId,
      title,
      is_public: toIsPublic(isPublic),
      ...(description ? { description } : {}),
    })
    .select('id')
    .maybeSingle();
}
