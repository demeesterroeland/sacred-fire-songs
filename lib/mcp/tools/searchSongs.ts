import { z } from 'zod';
import { executeFilter } from '@/lib/declarative-filter/engine';
import type { Song } from '@/lib/songUtils';
import { songAuthorNames } from '@/lib/songs/authors';
import { LANGUAGES_PARENT_SLUG, matchesSongbook, songLanguages, type LanguageRef } from '@/lib/songs/browseFilters';
import { songFilterConfig } from '@/lib/songs/filterConfig';
import { fetchAllSongRows, mapCompositionToSong } from '@/lib/songs/queries';
import { foldForSearch, rankSongsBySearch, songSearchMatch } from '@/lib/songs/search';
import { translationLanguageTag } from '@/lib/songs/versionLabels';
import { songVersionHref } from '@/lib/songs/versionOrder';
import { webLink } from '../links';
import { pageInput, paginateList } from '../pagination';
import { defineTool } from './tool';

/**
 * Is `wanted` this language? By slug, by name in any app language, or by tag ("es"). A category may
 * carry two names ("Quechua / Kichwa").
 */
function isLanguage(language: LanguageRef, wanted: string): boolean {
  const query = foldForSearch(wanted);
  const tag = translationLanguageTag(wanted.toLowerCase());
  return (
    foldForSearch(language.slug) === query ||
    language.name
      .split('/')
      .some((name) => foldForSearch(name) === query || (tag !== null && translationLanguageTag(name) === tag))
  );
}

const text = (max: number) => z.string().trim().max(max).optional();

/**
 * The search of the song list (`/songs`): the same rows, matcher, filters and ranking. Row-level
 * security of the caller decides which songs are in the list at all.
 */
export const searchSongs = defineTool({
  name: 'search_songs',
  title: 'Search songs',
  description:
    'Search the songbook. Words match titles, other titles, translated titles, authors, categories and lyrics; ' +
    'case and accents do not matter. All filters are optional and combine. Without any, it lists every song by title.',
  scope: 'songs:read',
  readOnly: true,
  inputSchema: z.object({
    query: text(200).describe('Words to look for.'),
    language: text(60).describe('Language of the song: a tag ("es"), a name ("Spanish") or a slug of list_categories.'),
    category: text(100).describe('Slug of a category or of a category group, from list_categories.'),
    songbook: text(200).describe('Id of a songbook, from list_songbooks.'),
    artist: text(200).describe('Name of an author, from list_artists.'),
    hasChords: z.boolean().optional().describe('true: only songs with chords.'),
    hasRecording: z
      .boolean()
      .optional()
      .describe('true: only songs with a melody to listen to or read (a media link or melody notation).'),
    ...pageInput,
  }),
  async run(input, { supabase }, { siteOrigin }) {
    const { query = '', language, category, songbook, artist, hasChords, hasRecording } = input;

    const load = async () => {
      const { data, error } = await fetchAllSongRows(supabase);
      if (error) throw error;
      const songs = data.map((row) => mapCompositionToSong(row));
      const { filteredItems } = executeFilter(songs, songFilterConfig, {
        status: 'all',
        search: query,
        artist,
        chords: hasChords,
        melody: hasRecording,
      });
      const matches = filteredItems.filter(
        (song) =>
          matchesSongbook(song, songbook) &&
          (!language || songLanguages(song).some((found) => isLanguage(found, language))) &&
          (!category ||
            songFilterConfig.category!.match(song, category) ||
            songFilterConfig.tags!.match(song, [category]))
      );
      const byTitle = matches.sort((a, b) => a.title.localeCompare(b.title, 'en') || a.id.localeCompare(b.id));
      return rankSongsBySearch(byTitle, query);
    };

    const page = await paginateList<Song>(input, load);
    return {
      ...page,
      items: page.items.map((song) => {
        const match = songSearchMatch(song, query);
        return {
          id: song.id,
          url: webLink(siteOrigin, songVersionHref(song.id, null)),
          title: song.title,
          authors: songAuthorNames({ authors: song.authors, originalAuthor: song.author }),
          languages: songLanguages(song).map(({ name }) => name),
          categories: (song.categories ?? [])
            .filter((c) => c.parentSlug !== LANGUAGES_PARENT_SLUG)
            .map((c) => c.slug),
          key: song.songKey ?? null,
          hasChords: song.hasChords ?? false,
          hasRecording: song.hasMelody ?? false,
          isPublic: song.isPublic,
          ...(match && match.field !== 'title' ? { matchedBy: match.field } : {}),
        };
      }),
    };
  },
});
