/**
 * One song as MCP clients get it (Stories 8.1.4 #710 and 8.1.5 #711): the answer of `get_song` and the
 * content of `sfs://songs/{id}`. Read with the song page's own query, so row-level security decides.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { cleanAuthors, songAuthorNames } from '@/lib/songs/authors';
import { fetchSongRedirect } from '@/lib/songs/linkSong';
import { songByIdQuery } from '@/lib/songs/songSelect';
import { songVersionHref, sortVersions } from '@/lib/songs/versionOrder';
import { bookName, cleanPage, differingOriginalTitle, sortSources, type VersionSourceRow } from '@/lib/songs/versionSources';
import { toolNotFound } from './errors';
import { webLink } from './links';

/** The part of `SONG_SELECT` shown here. */
type SongRow = {
  title: string;
  aliases: string[] | null;
  original_author: string | null;
  authors: string[] | null;
  song_versions: {
    id: string;
    version_name: string | null;
    version_kind: string | null;
    created_at: string | null;
    key: string | null;
    capo: number | null;
    tuning: string | null;
    beats: string | null;
    song_note: string | null;
    song_version_sources: VersionSourceRow[] | null;
  }[];
  song_translations: { language: string; title: string | null; lyrics: string | null; translator: string | null }[] | null;
  song_category_map: { categories: { name: string; slug: string; parent: { name: string } | null } | null }[];
};

const text = (value: string | null | undefined): string | null => value?.trim() || null;

function sourcesOf(rows: VersionSourceRow[] | null, songTitle: string) {
  return sortSources(rows ?? []).flatMap((row) => {
    const book = Array.isArray(row.songbooks) ? row.songbooks[0] : row.songbooks;
    if (!book) return [];
    return [
      {
        songbookId: book.id,
        songbook: bookName(book),
        page: cleanPage(row.page),
        originalTitle: differingOriginalTitle(row.original_title, songTitle),
        compiler: text(book.compiler),
      },
    ];
  });
}

async function readRow(supabase: SupabaseClient, id: string): Promise<SongRow | null> {
  const { data, error } = await songByIdQuery(supabase, id);
  if (error) throw error;
  return data as unknown as SongRow | null;
}

/** The song with this id, or the song it was linked into (`composition_redirects`). */
async function findSong(supabase: SupabaseClient, id: string) {
  const song = await readRow(supabase, id);
  if (song) return { id, song };
  const target = await fetchSongRedirect(supabase, id);
  const linked = target ? await readRow(supabase, target) : null;
  if (!target || !linked) throw toolNotFound('song');
  return { id: target, song: linked, redirectedFrom: id };
}

export async function readSongDetails(supabase: SupabaseClient, requestedId: string, siteOrigin: string) {
  const { id, song, redirectedFrom } = await findSong(supabase, requestedId);
  return {
    id,
    ...(redirectedFrom ? { redirectedFrom } : {}),
    url: webLink(siteOrigin, songVersionHref(id, null)),
    title: song.title,
    aliases: cleanAuthors(song.aliases),
    authors: songAuthorNames({ authors: song.authors, originalAuthor: song.original_author }),
    categories: song.song_category_map.flatMap(({ categories: category }) =>
      category ? [{ name: category.name, slug: category.slug, group: category.parent?.name ?? null }] : []
    ),
    translations: (song.song_translations ?? []).map((translation) => ({
      language: translation.language,
      title: text(translation.title),
      translator: text(translation.translator),
      lyrics: text(translation.lyrics),
    })),
    versions: sortVersions(song.song_versions).map((version) => ({
      id: version.id,
      name: version.version_name,
      kind: version.version_kind,
      key: version.key,
      capo: version.capo,
      tuning: version.tuning,
      beats: text(version.beats),
      note: text(version.song_note),
      sources: sourcesOf(version.song_version_sources, song.title),
    })),
  };
}
