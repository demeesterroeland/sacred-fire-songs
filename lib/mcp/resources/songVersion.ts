import { z } from 'zod';
import { parseChordPro } from '@/lib/chordProParsing';
import { toolNotFound } from '../errors';
import { renderSong } from '../songText';
import { readSongVersion } from '../songVersion';
import type { McpResource } from './resource';

const ids = z.object({ id: z.guid(), versionId: z.guid() });

export const songVersionResource: McpResource = {
  name: 'song-version',
  title: 'Song version (ChordPro)',
  description: 'Lyrics and chords of one version of a song, to attach as context. get_song lists the ids.',
  mimeType: 'text/plain',
  uriTemplate: 'sfs://songs/{id}/versions/{versionId}',
  scope: 'songs:read',
  async read(variables, { supabase }) {
    const address = ids.safeParse(variables);
    if (!address.success) throw toolNotFound('song version');
    const { song, version } = await readSongVersion(supabase, address.data.id, address.data.versionId);
    const { content, key, capo } = renderSong(version);
    // An attached text stands on its own: it names what the database holds apart from the lyrics.
    const written = parseChordPro(content);
    const header = [
      written.title ? null : `{title: ${song.title}}`,
      written.key || !key ? null : `{key: ${key}}`,
      written.capo || !capo ? null : `{capo: ${capo}}`,
    ].filter((line) => line !== null);
    return [...header, content].join('\n');
  },
};
