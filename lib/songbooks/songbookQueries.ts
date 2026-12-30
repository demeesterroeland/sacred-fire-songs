/**
 * The songbook queries with the rights of the given client: the pages (`serverQueries.ts`) and the MCP
 * tools (#711) share them. See `serverQueries.ts` for who reads what.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { buildSongbookDetail, buildSongbookList, type RawSongbook, type SongbookDetail, type SongbookSummary } from './songbookPage';
import { SONGBOOK_LIST_SELECT, SONGBOOK_PAGE_SELECT } from './songbookSelect';

export async function querySongbooks(supabase: SupabaseClient, locale = 'en'): Promise<SongbookSummary[]> {
  const { data, error } = await supabase.from('songbooks').select(SONGBOOK_LIST_SELECT).order('title');
  if (error) throw error;
  return buildSongbookList((data ?? []) as unknown as RawSongbook[], locale);
}

export async function querySongbook(supabase: SupabaseClient, id: string, locale = 'en'): Promise<SongbookDetail | null> {
  const { data, error } = await supabase.from('songbooks').select(SONGBOOK_PAGE_SELECT).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ? buildSongbookDetail(data as unknown as RawSongbook, locale) : null;
}
