// Chore 9.1.13 (#695): properties of the ChordPro reader that must hold for every input (L2, pure logic).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { convertChordsOverLyricsToChordPro, hasChords, parseChordPro } from '@/lib/chordProParsing';
import {
  PROPERTY_RUN,
  anyText,
  bareChordLine,
  bracketChords,
  chordProSong,
  mixedSong,
  plainLyricLine,
  songText,
  withoutBrackets,
  words,
} from '../../../support/chordArbitraries';

/** A chords-over-lyrics song: pairs of a chord line and its lyric line. */
const overLyricsSong = fc.array(fc.tuple(bareChordLine, plainLyricLine), { minLength: 1, maxLength: 4 });
const pairText = (pairs: [string, string][]) => pairs.map(([c, l]) => `${c}\n${l}`).join('\n');

describe('parsing ChordPro text', () => {
  it('never throws, whatever the text', () => {
    fc.assert(
      fc.property(anyText, (text) => {
        expect(typeof parseChordPro(text).cleanContent).toBe('string');
        expect(typeof convertChordsOverLyricsToChordPro(text)).toBe('string');
        expect(typeof hasChords(text)).toBe('boolean');
      }),
      PROPERTY_RUN,
    );
  });

  it('reads back the title, author, key and capo that were written, and keeps them out of the body', () => {
    fc.assert(
      fc.property(words, words, fc.constantFrom('C', 'F#m', 'Bb'), fc.integer({ min: 0, max: 11 }), plainLyricLine, (title, author, key, capo, lyric) => {
        const parsed = parseChordPro(`{title: ${title}}\n{author: ${author}}\n{key: ${key}}\n{capo: ${capo}}\n${lyric}`);
        expect(parsed).toEqual({ title, author, key, capo: String(capo), cleanContent: lyric });
      }),
      PROPERTY_RUN,
    );
  });
});

describe('text that is already ChordPro', () => {
  it('comes through the chords-over-lyrics conversion unchanged', () => {
    fc.assert(
      fc.property(chordProSong, (song) => {
        expect(convertChordsOverLyricsToChordPro(song)).toBe(song);
      }),
      PROPERTY_RUN,
    );
  });
});

describe('chords written above the lyrics', () => {
  it('keeps every chord, in order, and every lyric line', () => {
    fc.assert(
      fc.property(overLyricsSong, (pairs) => {
        const out = convertChordsOverLyricsToChordPro(pairText(pairs)).split('\n');
        expect(out).toHaveLength(pairs.length);
        pairs.forEach(([chords, lyric], i) => {
          expect(bracketChords(out[i])).toEqual(chords.split(/\s+/));
          // Chords beyond the end of the lyric pad it with spaces; nothing else changes.
          expect(withoutBrackets(out[i]).trimEnd()).toBe(lyric);
        });
      }),
      PROPERTY_RUN,
    );
  });

  it('keeps the stanza breaks, also right after a chord line', () => {
    fc.assert(
      fc.property(fc.array(fc.oneof(bareChordLine, plainLyricLine, fc.constant('')), { minLength: 1, maxLength: 8 }), (lines) => {
        const blank = (text: string) => text.split('\n').filter((l) => l.trim() === '').length;
        expect(blank(convertChordsOverLyricsToChordPro(lines.join('\n')))).toBe(blank(lines.join('\n')));
      }),
      PROPERTY_RUN,
    );
  });

  it('reads the same when converted a second time, as an imported song is when it is shown', () => {
    fc.assert(
      fc.property(fc.array(fc.oneof(bareChordLine, plainLyricLine, fc.constant('')), { minLength: 1, maxLength: 8 }), (lines) => {
        const once = convertChordsOverLyricsToChordPro(lines.join('\n'));
        expect(convertChordsOverLyricsToChordPro(once)).toBe(once);
      }),
      PROPERTY_RUN,
    );
  });
});

describe('a song that mixes both layouts, sections, comments and stanza breaks', () => {
  it('reads the same when converted a second time', () => {
    fc.assert(
      fc.property(mixedSong, (lines) => {
        const once = convertChordsOverLyricsToChordPro(songText(lines));
        expect(convertChordsOverLyricsToChordPro(once)).toBe(once);
      }),
      PROPERTY_RUN,
    );
  });

  it('keeps the stanza breaks', () => {
    fc.assert(
      fc.property(mixedSong, (lines) => {
        const out = convertChordsOverLyricsToChordPro(songText(lines));
        expect(out.split('\n').filter((l) => l === '')).toHaveLength(lines.filter((l) => l.kind === 'blank').length);
      }),
      PROPERTY_RUN,
    );
  });

  it('leaves ChordPro lines and directives as written, in order', () => {
    fc.assert(
      fc.property(mixedSong, (lines) => {
        const kept = lines.filter((l) => l.kind === 'chordPro' || l.kind === 'directive').map((l) => l.text);
        const out = convertChordsOverLyricsToChordPro(songText(lines)).split('\n');
        let from = 0;
        for (const line of kept) {
          const at = out.indexOf(line, from);
          expect(at, line).toBeGreaterThanOrEqual(0);
          from = at + 1;
        }
      }),
      PROPERTY_RUN,
    );
  });

  it('merges every chord line that stands above a lyric line, and counts as a song with chords', () => {
    fc.assert(
      fc.property(mixedSong, (lines) => {
        const out = convertChordsOverLyricsToChordPro(songText(lines));
        const merged = lines.filter((l, i) => l.kind === 'chords' && ['lyrics', 'blank'].includes(lines[i + 1]?.kind ?? ''));
        const left = lines.filter((l) => l.kind === 'chords').length - merged.length;
        const chordLines = new Set(lines.filter((l) => l.kind === 'chords').map((l) => l.text));
        expect(out.split('\n').filter((l) => chordLines.has(l))).toHaveLength(left);
        if (chordLines.size > 0) {
          expect(hasChords(songText(lines))).toBe(true);
          expect(hasChords(out)).toBe(true);
        }
      }),
      PROPERTY_RUN,
    );
  });
});

describe('counterexamples the properties found (#695)', () => {
  it.each([
    ['a ChordPro line of mostly one-letter words', 'E E la[C]la\n', 'E E la[C]la\n'],
    ['a comment that names notes', '{c: A A A}\nla', '{c: A A A}\nla'],
    ['a chord line above a ChordPro line', 'E A\n[E]Hola', 'E A\n[E]Hola'],
    ['a blank line after a chord line', 'C\n\nla', '[C]\n\nla'],
    ['chords above the lyrics written with ♭ and ♯', 'F♯m  B♭/D♭\nla danza', '[F♯m]la da[B♭/D♭]nza'],
    ['a major seventh written `ma7` above the lyrics', 'Cma7  Fma7\nla danza', '[Cma7]la dan[Fma7]za'],
    ['sung words that look almost like chords', 'Amma Ama Dada\nla', 'Amma Ama Dada\nla'],
  ])('%s', (_name, input, expected) => {
    expect(convertChordsOverLyricsToChordPro(input)).toBe(expected);
  });

  it.each(['F♯m  B♭\nla', '[F♯m]la[B♭]', 'Cma7  Fma7\nla', '[Cma7]la'])('%j is a song with chords', (song) => {
    expect(hasChords(song)).toBe(true);
  });
});
