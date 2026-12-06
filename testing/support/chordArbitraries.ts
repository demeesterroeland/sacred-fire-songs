/**
 * fast-check arbitraries and run settings shared by the `*.property.test.ts` files (#695).
 */
import fc from 'fast-check';

/**
 * Fixed seed and bounded runs, so CI is deterministic. On failure fast-check prints the seed, the path and the shrunk
 * counterexample; replay it by passing that `seed` and `path` to `fc.assert`.
 */
export const PROPERTY_RUN = { seed: 695, numRuns: 200 } as const;

const NOTES = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];
const GLYPH_NOTES = ['C♯', 'D♭', 'E♭', 'F♯', 'A♭', 'B♭'];
const QUALITIES = [
  '', 'm', '7', 'm7', 'maj7', 'ma7', 'M7', 'Δ7', '^7', 'min7', 'mi7', 'dim', 'dim7', 'aug', '+', 'sus2', 'sus4',
  'add9', '(add9)', 'madd9', '7(b9,#11)', '6/9', 'm7b5', '°7', 'ø7', '7alt', '13',
];

export const note = fc.constantFrom(...NOTES, ...GLYPH_NOTES);
export const quality = fc.constantFrom(...QUALITIES);

/** One chord: root, quality and sometimes a bass note. */
export const chord = fc
  .tuple(note, quality, fc.option(note, { nil: undefined, freq: 4 }))
  .map(([root, q, bass]) => `${root}${q}${bass ? `/${bass}` : ''}`);

/** A chord, or two or three alternative chords (`A7/C7`). */
export const chordOrAlternative = fc.oneof(
  { weight: 5, arbitrary: chord },
  {
    weight: 1,
    arbitrary: fc
      .array(fc.tuple(note, fc.constantFrom('7', 'm', 'sus4', 'm7')).map(([n, q]) => `${n}${q}`), { minLength: 2, maxLength: 3 })
      .map((parts) => parts.join('/')),
  },
);

/** Sung words, with the one-letter words a mantra has and that also name a note (`A`, `E`). */
export const word = fc.constantFrom('la', 'Danza', 'cielo', 'agua', 'señor', 'baila,', 'oh-', 'Om', 'I', 'A', 'E', 'ॐ', 'שלום');
export const words = fc.array(word, { minLength: 1, maxLength: 4 }).map((w) => w.join(' '));

/** A ChordPro line: lyrics with at least one `[chord]`. */
export const chordProLine = fc
  .tuple(
    fc.option(words, { nil: '' }),
    fc.array(fc.tuple(chordOrAlternative, fc.oneof(words, words.map((w) => `${w} `), fc.constant(''))), { minLength: 1, maxLength: 4 }),
  )
  .map(([lead, segments]) => lead + segments.map(([c, lyric]) => `[${c}]${lyric}`).join(''));

export const commentLine = fc.oneof(words, words.map((w) => `play ${w}`)).map((text) => `{c: ${text}}`);

/** A ChordPro song body: sung lines, comments and stanza breaks. */
export const chordProSong = fc
  .array(
    fc.oneof({ weight: 6, arbitrary: chordProLine }, { weight: 1, arbitrary: commentLine }, { weight: 1, arbitrary: fc.constant('') }),
    { minLength: 1, maxLength: 8 },
  )
  .map((lines) => lines.join('\n'));

/** A line of chords written above the lyrics, at least two spaces apart. */
export const bareChordLine = fc
  .array(fc.tuple(fc.constantFrom('C', 'C#m', 'D7', 'Em', 'F#', 'G/B', 'Am7', 'Bb', 'Dsus4'), fc.integer({ min: 2, max: 8 })), {
    minLength: 1,
    maxLength: 5,
  })
  .map((tokens) => tokens.map(([c, gap]) => c + ' '.repeat(gap)).join('').trimEnd());

/** A lyric line that cannot be mistaken for a chord line. */
export const plainLyricLine = fc
  .array(fc.constantFrom('la', 'danza', 'del', 'cielo', 'agua', 'señor', 'viento'), { minLength: 1, maxLength: 6 })
  .map((w) => w.join(' '));

/** Any text, weighted to the characters the parsers care about. */
export const anyText = fc.oneof(
  fc.string({ unit: 'binary', maxLength: 200 }),
  fc
    .array(fc.constantFrom('[', ']', '{', '}', ':', '/', '|', ' ', '  ', '\n', '\r\n', 'A', 'm', '7', '#', 'b', '♭', 'x', 'c', 'la', 'start_of_chorus', 'end_of_chorus', 'start_of_repeat', 'title', 'key', 'define', '\\', '%', '"', '*'), {
      maxLength: 60,
    })
    .map((parts) => parts.join('')),
);

/** The `[…]` tokens of a text, in order. */
export const bracketChords = (text: string): string[] => [...text.matchAll(/\[([^\][\n]*)\]/g)].map((m) => m[1]);

/** The text without its `[…]` tokens. */
export const withoutBrackets = (text: string): string => text.replace(/\[[^\][\n]*\]/g, '');

const PITCH: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/**
 * A chord with its note names replaced by pitch classes, so `C#m/G#` and `Dbm/Ab` compare equal. Quality text stays.
 * `shift` moves every note, which gives the expected result of a transpose independently of the code under test.
 */
export function pitches(text: string, shift = 0): string {
  return text.replace(/(^|\/)([A-G])([#b♯♭]?)/g, (_m, slash: string, letter: string, sign: string) => {
    const offset = sign === '#' || sign === '♯' ? 1 : sign === 'b' || sign === '♭' ? -1 : 0;
    return `${slash}<${(((PITCH[letter] + offset + shift) % 12) + 12) % 12}>`;
  });
}
