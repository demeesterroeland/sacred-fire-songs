/**
 * The text of a song version for an AI client (Story 8.1.6, #712). It uses the parser and the transposer of the
 * reader, so a client gets what the song page shows. Pure: no I/O.
 */
import { convertChordsOverLyricsToChordPro, isBareChordLine, parseChordPro } from '@/lib/chordProParsing';
import { parseChordProForDisplay, type ChordProLine, type ChordProSection } from '@/lib/chordUtils';
import { readKey, semitonesBetween, transposeChordPro, transposeKey } from '@/lib/reader/transpose';
import { REPEAT_START, repeatEndText } from '@/lib/songs/repeatMarks';
import { versionHasChords } from '@/lib/songs/versionFlags';
import { toolInvalidInput } from './errors';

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

/** What is left to sing: no chord lines that stand without a lyric line. */
function sungText(chordPro: string): string {
  return chordPro
    .split('\n')
    .filter((line) => !isBareChordLine(line))
    .join('\n');
}

type TextOptions = {
  /** A row of chords above each lyric line. */
  chords: boolean;
  /** Also leave out comments that are a line of chords ("Intro: G D"). */
  lyricsOnly: boolean;
};

/** One line of the song page as plain text: the chord row (when asked) and the lyric row, with the repeat signs. */
function textRows({ items, repeat }: ChordProLine, options: TextOptions): string[] {
  let chords = '';
  let lyrics = '';
  for (const item of items) {
    if (item.comment !== undefined) {
      if (!options.lyricsOnly || !isBareChordLine(item.comment)) lyrics += `${item.comment} `;
      continue;
    }
    if (options.chords && item.chords) {
      // Above its syllable, or just after the chord before it: words are never pulled apart.
      const column = Math.max(lyrics.length, chords ? chords.length + 1 : 0);
      chords = chords.padEnd(column) + item.chords;
    }
    lyrics += item.lyrics ?? '';
  }
  lyrics = lyrics.trimEnd();
  if (repeat) {
    const gutter = `${REPEAT_START} `;
    const indent = ' '.repeat(gutter.length);
    if (chords) chords = indent + chords;
    lyrics = (repeat.start ? gutter : indent) + lyrics + (repeat.end ? ` ${repeatEndText(repeat.times)}` : '');
  }
  return [chords, lyrics].map((row) => row.trimEnd()).filter((row) => row !== '');
}

function textSection({ label, lines }: ChordProSection, options: TextOptions): string {
  const rows = lines.flatMap((line) => textRows(line, options));
  if (rows.length === 0) return '';
  return (label ? [label, ...rows] : rows).join('\n');
}

/**
 * For a text the parser cannot read (a bracket or brace left open): the song page shows nothing then, but a client
 * would take an empty answer for a song without words. Takes the directives and, unless asked, the chords out by hand.
 */
function strippedText(chordPro: string, { chords }: TextOptions): string {
  const text = chordPro.replace(/\{[^{}\n]*\}/g, '');
  return (chords ? text : text.replace(/\[[^\][\n]*\]|\[\S*/g, '')).trim();
}

/** The stanzas of the song page, one blank line apart; no directives. */
function plainText(chordPro: string, options: TextOptions): string {
  const stanzas = parseChordProForDisplay(chordPro)
    .map((section) => textSection(section, options))
    .filter((text) => text !== '');
  return stanzas.length > 0 ? stanzas.join('\n\n') : strippedText(chordPro, options);
}

function contentIn(format: SongFormat, chordPro: string, hasChords: boolean): string {
  if (format === 'chordpro') return chordPro;
  if (format === 'text') return plainText(chordPro, { chords: hasChords, lyricsOnly: false });
  return plainText(sungText(chordPro), { chords: false, lyricsOnly: true });
}

/** The way from the key the chords of the version are written in to the key asked. */
function semitonesToKey(transpose: string, key: string | null): number {
  const from = key ? readKey(key) : null;
  const to = readKey(transpose);
  if (!from || !to) throw toolInvalidInput('this version has no key to start from; give transpose in semitones');
  if (from.minor !== to.minor) {
    const mode = from.minor ? 'minor' : 'major';
    const example = from.minor ? `${transpose}m` : transpose.slice(0, -1);
    throw toolInvalidInput(`the version is in ${key}, a ${mode} key; give a ${mode} key such as ${example}`);
  }
  return semitonesBetween(from.pitch, to.pitch);
}

/**
 * How far to move the chords. A key asked is the key to hear, so the shapes are that key less the fret of the capo,
 * whatever fret the version was written for. Semitones move the sound from what it is now, and another fret then moves
 * the shapes the other way.
 */
function shapeShift(transpose: number | string, key: string | null, storedCapo: number, capo: number): number {
  const shift = typeof transpose === 'number' ? transpose + storedCapo - capo : semitonesToKey(transpose, key) - capo;
  return shift % 12 || 0;
}

/** The shift of the song page on this text; `{key:}` directives move with the chords, as in the PDF export. */
function transposed(content: string, semitones: number, key: string | null): string {
  if (semitones === 0) return content;
  return transposeChordPro(content, semitones, { key }).replace(
    /\{(key|k)\s*:\s*([^}]*)\}/gi,
    (_directive, name: string, value: string) => `{${name}: ${transposeKey(value.trim(), semitones)}}`
  );
}

/** The fret of a `{capo:}` directive, or 0 when its text is not one. */
function directiveCapo(value: string | undefined): number {
  const fret = Number(value);
  return Number.isInteger(fret) && fret >= 0 && fret <= 11 ? fret : 0;
}

/** The `{capo:}` directive names the fret the chords are written for now. */
function withCapo(content: string, capo: number): string {
  return content.replace(/\{capo\s*:[^}]*\}/gi, `{capo: ${capo}}`);
}

export type RenderOptions = {
  format?: SongFormat;
  /** Semitones, or the key to hear it in. */
  transpose?: number | string;
  /** The fret to put the capo on; the chords become the shapes that sound the same there. */
  capo?: number;
};

export function renderSong(version: RenderableVersion, options: RenderOptions = {}): RenderedSong {
  const { format = 'chordpro', transpose = 0 } = options;
  const stored = (version.content_chordpro ?? '').replace(/\r\n?/g, '\n');
  const hasChords = versionHasChords(version);
  // The columns of the version come first; a directive in the text stands in for an empty one.
  const written = parseChordPro(stored);
  const key = version.key?.trim() || written.key || null;
  const storedCapo = version.capo || directiveCapo(written.capo);
  // Without chords there is nothing to move (the song page offers no transpose either).
  const capo = hasChords ? (options.capo ?? storedCapo) : storedCapo;
  const semitones = hasChords ? shapeShift(transpose, key, storedCapo, capo) : 0;
  let chordPro = transposed(convertChordsOverLyricsToChordPro(stored), semitones, version.key);
  if (capo !== storedCapo) chordPro = withCapo(chordPro, capo);
  return {
    format,
    key: transposeKey(key, semitones),
    capo,
    hasChords,
    semitones,
    content: contentIn(format, chordPro, hasChords),
  };
}
