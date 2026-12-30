import { z } from 'zod';
import { MAX_SEMITONES, MIN_SEMITONES, TARGET_KEY } from '@/lib/reader/transpose';
import { renderSong, SONG_FORMATS } from '../songText';
import { readSongVersion } from '../songVersion';
import { requireTranspose } from '../transposeAccess';
import { defineTool } from './tool';

export const getSongVersion = defineTool({
  name: 'get_song_version',
  title: 'Get lyrics and chords',
  description:
    'Lyrics and chords of one version of a song. Without versionId it gives the first version of the song page; get_song lists the versions. As on the song page, transpose and capo need the token of a musician, expert or admin.',
  scope: 'songs:read',
  readOnly: true,
  inputSchema: z.object({
    id: z.guid().describe('The id of the song (UUID), as in its web address.'),
    versionId: z.guid().optional().describe('The id of the version (UUID); leave out for the first one.'),
    format: z
      .enum(SONG_FORMATS)
      .optional()
      .describe('chordpro (default), text (chords above the lyrics) or lyrics-only.'),
    transpose: z
      .union([z.number().int().min(MIN_SEMITONES).max(MAX_SEMITONES), z.string().regex(TARGET_KEY)])
      .optional()
      .describe(
        'Semitones (-11 to 11) to move the sound, or the key it has to sound in, such as "A" or "F#m". With a capo (the one asked, else the stored one) the chords are the shapes for that fret, so the "key" in the answer is that many semitones below the key asked. The stored song does not change.'
      ),
    capo: z
      .number()
      .int()
      .min(0)
      .max(11)
      .optional()
      .describe(
        'Fret for a capo (0 for none); leave out to keep the stored one. The chords become the shapes to play there, with the same sound.'
      ),
  }),
  async run({ id, versionId, format, transpose, capo }, caller) {
    // Before the song is read, so the refusal says nothing about it.
    if (transpose !== undefined || capo !== undefined) await requireTranspose(caller);
    const { song, version, ...found } = await readSongVersion(caller.supabase, id, versionId);
    const { content, ...rendered } = renderSong(version, { format, transpose, capo });
    return {
      ...found,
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
