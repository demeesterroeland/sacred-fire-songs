/**
 * The text of a song version for an AI client (Story 8.1.6, #712). It uses the parser and the transposer of the
 * reader, so a client gets what the song page shows. Pure: no I/O.
 */
import { convertChordsOverLyricsToChordPro } from '@/lib/chordProParsing';
import { versionHasChords } from '@/lib/songs/versionFlags';

export const SONG_FORMATS = ['chordpro', 'text', 'lyrics-only'] as const;
export type SongFormat = (typeof SONG_FORMATS)[number];

export type RenderedSong = {
  format: SongFormat;
  /** The key the chords are written in, or null when the version has none. */
  key: string | null;
  capo: number;
  hasChords: boolean;
  /** How far the chords moved from the stored song. */
  semitones: number;
  content: string;
};

export type RenderableVersion = { content_chordpro: string | null; key: string | null; capo: number | null };

export function renderSong(version: RenderableVersion): RenderedSong {
  const stored = (version.content_chordpro ?? '').replace(/\r\n?/g, '\n');
  return {
    format: 'chordpro',
    key: version.key?.trim() || null,
    capo: version.capo ?? 0,
    hasChords: versionHasChords(version),
    semitones: 0,
    content: convertChordsOverLyricsToChordPro(stored),
  };
}
