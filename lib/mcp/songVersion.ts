/**
 * The one way MCP reads a version of a song (Story 8.1.6, #712): the tool, the resource and the prompt all use it.
 * It reads with the caller's own client, so row-level security decides, and it only reads: an MCP call is not a view,
 * so nothing goes into "recently viewed".
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { SongTranslation } from '@/lib/songs/translations';
import type { VersionSourceRow } from '@/lib/songs/versionSources';
import { firstVersion, sortVersions } from '@/lib/songs/versionOrder';
import { toolNotFound } from './errors';
import { findSong } from './findSong';

export type McpVersionRow = {
  id: string;
  version_name: string | null;
  version_kind: string | null;
  created_at: string | null;
  content_chordpro: string | null;
  key: string | null;
  capo: number | null;
  tuning: string | null;
  song_note?: string | null;
  song_version_sources?: VersionSourceRow[] | null;
};

/** The part of `SONG_SELECT` read here. */
export type McpSongRow = {
  title: string;
  original_author?: string | null;
  authors?: string[] | null;
  song_versions: McpVersionRow[];
  song_translations?: SongTranslation[] | null;
  song_category_map?: { categories: { name: string; parent: { name: string } | null } | null }[] | null;
};

/**
 * The song and the asked version, or its first version (as the song page orders them). The old id of a linked song
 * gives the song it was linked into (`id`, with `redirectedFrom`). A hidden song and a missing one give the same
 * "not found"; a version id the song does not have is "not found" too, never another version.
 */
export async function readSongVersion(
  supabase: SupabaseClient,
  songId: string,
  versionId?: string
): Promise<{ id: string; redirectedFrom?: string; song: McpSongRow; version: McpVersionRow }> {
  const found = await findSong<McpSongRow>(supabase, songId);
  const { song_versions: versions } = found.song;
  const version =
    versionId === undefined ? firstVersion(versions) : sortVersions(versions).find(({ id }) => id === versionId);
  if (!version) throw toolNotFound('song version');
  return { ...found, version };
}
