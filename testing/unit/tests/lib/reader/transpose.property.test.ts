// Chore 9.1.13 (#695): properties of transposing that must hold for every chord and song (L2, pure logic).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { convertChordsOverLyricsToChordPro, isReadableChord, splitAlternativeChords } from '@/lib/chordProParsing';
import { transposeChordPro, transposeKey } from '@/lib/reader/transpose';
import {
  PROPERTY_RUN,
  anyText,
  bracketChords,
  chordOrAlternative,
  chordProSong,
  mixedSong,
  pitches,
  songText,
  withoutBrackets,
} from '../../../../support/chordArbitraries';

const semitones = fc.integer({ min: -11, max: 11 });
/** Keys as musicians write them; `transposeKey` names its results from this same set. */
const usualKey = fc.constantFrom(
  'C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B',
  'Cm', 'C#m', 'Dm', 'Ebm', 'Em', 'Fm', 'F#m', 'Gm', 'G#m', 'Am', 'Bbm', 'Bm',
);
const anyKey = fc.option(usualKey, { nil: undefined });
/**
 * Chords written with b/#. A ♭/♯ chord is left out of the exact round trip on purpose: a natural note carries no sign, so
 * `B♭` up to `B` and back is `Bb`. The reader always transposes from the stored text, so this never accumulates.
 */
const asciiChord = chordOrAlternative.filter((c) => !/[♭♯]/.test(c));

/** Transposes one chord the way a stored `[chord]` is transposed. */
const shift = (chord: string, n: number, key?: string) => transposeChordPro(`[${chord}]x`, n, { key }).slice(1, -2);

describe('transposing a chord', () => {
  it('by n and then by −n gives the same pitches, quality and bass', () => {
    fc.assert(
      fc.property(chordOrAlternative, semitones, anyKey, (chord, n, key) => {
        const back = shift(shift(chord, n, key), -n, transposeKey(key, n));
        expect(pitches(back)).toBe(pitches(chord));
      }),
      PROPERTY_RUN,
    );
  });

  it('by n and then by −n gives the very same chord when it is spelled the way its key asks', () => {
    fc.assert(
      fc.property(asciiChord, semitones, usualKey, (chord, n, key) => {
        // An octave up respells the chord for the key without moving it.
        const spelled = shift(chord, 12, key);
        expect(shift(shift(spelled, n, key), -n, transposeKey(key, n))).toBe(spelled);
      }),
      PROPERTY_RUN,
    );
  });

  it('by 12 keeps the pitches, and is the identity once spelled for the key', () => {
    fc.assert(
      fc.property(chordOrAlternative, usualKey, fc.constantFrom(12, -12), (chord, key, octave) => {
        const spelled = shift(chord, octave, key);
        expect(pitches(spelled)).toBe(pitches(chord));
        expect(shift(spelled, octave, key)).toBe(spelled);
      }),
      PROPERTY_RUN,
    );
  });

  it('moves every note by exactly n semitones and always gives a valid chord', () => {
    fc.assert(
      fc.property(chordOrAlternative, semitones, anyKey, (chord, n, key) => {
        const moved = shift(chord, n, key);
        expect(pitches(moved)).toBe(pitches(chord, n));
        for (const part of splitAlternativeChords(moved) ?? [moved]) expect(isReadableChord(part), part).toBe(true);
      }),
      PROPERTY_RUN,
    );
  });

  it('spells a major seventh the same however the quality is written', () => {
    const root = fc.constantFrom('C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B');
    fc.assert(
      fc.property(root, fc.constantFrom('ma7', 'M7', 'Δ7', '^7'), semitones, (note, quality, n) => {
        const movedRoot = shift(`${note}${quality}`, n).slice(0, -quality.length);
        expect(`${movedRoot}maj7`).toBe(shift(`${note}maj7`, n));
        expect(transposeKey(`${note}${quality}`, n)).toBe(`${transposeKey(`${note}maj7`, n).slice(0, -4)}${quality}`);
      }),
      PROPERTY_RUN,
    );
  });

  it('spells a minor chord the same however the quality is written', () => {
    const root = fc.constantFrom('C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B');
    fc.assert(
      fc.property(root, fc.constantFrom('min', 'mi', 'm7', 'madd9'), semitones, (note, quality, n) => {
        const movedRoot = shift(`${note}${quality}`, n).slice(0, -quality.length);
        expect(`${movedRoot}m`).toBe(shift(`${note}m`, n));
      }),
      PROPERTY_RUN,
    );
  });

  it('twice is the same as once by the sum', () => {
    fc.assert(
      fc.property(chordOrAlternative, semitones, semitones, (chord, a, b) => {
        expect(pitches(shift(shift(chord, a), b))).toBe(pitches(chord, a + b));
      }),
      PROPERTY_RUN,
    );
  });
});

describe('transposing a key', () => {
  it('by n and then by −n is the identity', () => {
    fc.assert(
      fc.property(usualKey, semitones, (key, n) => {
        expect(transposeKey(transposeKey(key, n), -n)).toBe(key);
      }),
      PROPERTY_RUN,
    );
  });

  it('by 12 is the identity', () => {
    fc.assert(
      fc.property(usualKey, fc.constantFrom(12, -12), (key, octave) => {
        expect(transposeKey(key, octave)).toBe(key);
      }),
      PROPERTY_RUN,
    );
  });
});

describe('transposing a song', () => {
  it('keeps the number of chords, the lyrics, the comments and the line breaks', () => {
    fc.assert(
      fc.property(chordProSong, semitones, (song, n) => {
        const moved = transposeChordPro(song, n);
        expect(bracketChords(moved).length).toBe(bracketChords(song).length);
        expect(withoutBrackets(moved)).toBe(withoutBrackets(song));
      }),
      PROPERTY_RUN,
    );
  });

  it('moves every chord of a song that mixes both layouts, and nothing else', () => {
    // 0 returns the stored text as it is, so there is nothing to compare.
    fc.assert(
      fc.property(mixedSong, semitones.filter((n) => n !== 0), (lines, n) => {
        const chordLines = new Set(lines.filter((l) => l.kind === 'chords').map((l) => l.text));
        const read = convertChordsOverLyricsToChordPro(songText(lines)).split('\n');
        const moved = transposeChordPro(songText(lines), n).split('\n');
        expect(moved).toHaveLength(read.length);
        read.forEach((line, i) => {
          // A chord line with no lyric below it stays a line of chords and is shifted in place.
          if (chordLines.has(line)) {
            expect(moved[i].split(/\s+/).map((c) => pitches(c))).toEqual(line.split(/\s+/).map((c) => pitches(c, n)));
          } else {
            expect(bracketChords(moved[i]).map((c) => pitches(c))).toEqual(bracketChords(line).map((c) => pitches(c, n)));
            expect(withoutBrackets(moved[i])).toBe(withoutBrackets(line));
          }
        });
      }),
      PROPERTY_RUN,
    );
  });

  it('never throws, whatever the text, the shift and the key', () => {
    fc.assert(
      fc.property(anyText, fc.integer({ min: -48, max: 48 }), fc.option(anyText, { nil: undefined }), (text, n, key) => {
        expect(typeof transposeChordPro(text, n, { key })).toBe('string');
        expect(() => transposeKey(key, n)).not.toThrow();
      }),
      PROPERTY_RUN,
    );
  });
});

describe('counterexamples the properties found (#695)', () => {
  it.each([
    ['[Bbma7]x', 3, '[Dbma7]x'],
    ['[Ami]x', 11, '[G#mi]x'],
    ['E E la[C]la', -1, 'E E la[B]la'],
  ])('%s by %i is %s', (song, n, expected) => {
    expect(transposeChordPro(song, n)).toBe(expected);
  });

  it('keeps a major seventh key major', () => {
    expect(transposeKey('Cma7', 8)).toBe('Abma7');
    expect(transposeKey('Amadd9', 2)).toBe('Bmadd9');
  });
});
