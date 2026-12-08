import { z } from 'zod';
import { renderSong } from '../songText';
import { readSongVersion } from '../songVersion';
import { defineTool } from './tool';

export const getSongVersion = defineTool({
  name: 'get_song_version',
  title: 'Get lyrics and chords',
  description:
    'Lyrics and chords of one version of a song, as ChordPro. Without versionId it gives the first version of the song page; get_song lists the versions.',
  scope: 'songs:read',
  readOnly: true,
  inputSchema: z.object({
    id: z.guid().describe('The id of the song (UUID), as in its web address.'),
    versionId: z.guid().optional().describe('The id of the version (UUID); leave out for the first one.'),
  }),
  async run({ id, versionId }, { supabase }) {
    const { song, version } = await readSongVersion(supabase, id, versionId);
    const { content, ...rendered } = renderSong(version);
    return {
      id,
      title: song.title,
      versionId: version.id,
      versionName: version.version_name,
      kind: version.version_kind,
      tuning: version.tuning,
      ...rendered,
      content,
    };
  },
});
