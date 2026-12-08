import { z } from 'zod';
import { songAuthorNames } from '@/lib/songs/authors';
import { songByIdQuery } from '@/lib/songs/songSelect';
import { sortVersions } from '@/lib/songs/versionOrder';
import { toolNotFound } from '../errors';
import { defineTool } from './tool';

/** The part of `SONG_SELECT` this tool shows. */
type SongRow = {
  title: string;
  original_author: string | null;
  authors: string[] | null;
  song_versions: {
    id: string;
    version_name: string | null;
    version_kind: string | null;
    created_at: string | null;
    key: string | null;
    capo: number | null;
  }[];
  song_category_map: { categories: { name: string; parent: { name: string } | null } | null }[];
};

export const getSong = defineTool({
  name: 'get_song',
  title: 'Get a song',
  description: 'One song by its id: title, authors, categories and the list of its versions (without lyrics).',
  scope: 'songs:read',
  readOnly: true,
  inputSchema: z.object({ id: z.guid().describe('The id of the song (UUID), as in its web address.') }),
  async run({ id }, { supabase }) {
    const { data, error } = await songByIdQuery(supabase, id);
    if (error) throw error;
    if (!data) throw toolNotFound('song');
    const song = data as unknown as SongRow;
    return {
      id,
      title: song.title,
      authors: songAuthorNames({ authors: song.authors, originalAuthor: song.original_author }),
      categories: song.song_category_map.flatMap(({ categories: category }) =>
        category ? [{ name: category.name, group: category.parent?.name ?? null }] : []
      ),
      versions: sortVersions(song.song_versions).map((version) => ({
        id: version.id,
        name: version.version_name,
        kind: version.version_kind,
        key: version.key,
        capo: version.capo,
      })),
    };
  },
});
