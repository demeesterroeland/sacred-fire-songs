import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * The songs a member viewed, newest first, for the given session (row-level security: own views only). `count` rows
 * from `offset`. A song the session cannot see any more has `compositions: null`.
 */
export function recentViewsQuery(supabase: SupabaseClient, userId: string, count: number, offset = 0) {
  return supabase
    .from('song_views')
    .select('viewed_at, compositions(id, title, original_author, authors)')
    .eq('user_id', userId)
    .order('viewed_at', { ascending: false })
    .order('id')
    .range(offset, offset + count - 1);
}
