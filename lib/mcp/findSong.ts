/**
 * The one way MCP looks a song up by id, so every tool, resource and prompt treats an old id alike: a song that was
 * linked into another one resolves to that one (`composition_redirects`). It reads with the caller's own client, so
 * row-level security decides, and a hidden song and a missing one give the same "not found".
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { fetchSongRedirect } from '@/lib/songs/linkSong';
import { songByIdQuery } from '@/lib/songs/songSelect';
import { toolNotFound } from './errors';

async function readRow<Row>(supabase: SupabaseClient, id: string): Promise<Row | null> {
  const { data, error } = await songByIdQuery(supabase, id);
  if (error) throw error;
  return data as unknown as Row | null;
}

/** `Row` is the part of `SONG_SELECT` the caller reads. */
export async function findSong<Row>(
  supabase: SupabaseClient,
  id: string
): Promise<{ id: string; song: Row; redirectedFrom?: string }> {
  const song = await readRow<Row>(supabase, id);
  if (song) return { id, song };
  const target = await fetchSongRedirect(supabase, id);
  const linked = target ? await readRow<Row>(supabase, target) : null;
  if (!target || !linked) throw toolNotFound('song');
  return { id: target, song: linked, redirectedFrom: id };
}
