// Story 8.1.6 (#712): get_song_version, through the endpoint with the SDK client.
import { describe, expect, it, vi } from 'vitest';
import { transposeChordPro } from '@/lib/reader/transpose';
import { callSongTool } from '../../../../support/mcpSongSession';

const SONG_ID = '11111111-1111-1111-1111-111111111111';
const ORIGINAL_ID = '22222222-2222-2222-2222-222222222222';
const VARIANT_ID = '33333333-3333-3333-3333-333333333333';
const ELSEWHERE_ID = '44444444-4444-4444-4444-444444444444';

const version = (id: string, extra: Record<string, unknown>) => ({
  id,
  version_name: 'Standard',
  version_kind: 'original',
  created_at: '2026-01-01',
  content_chordpro: '[G]Agua de las es[C]trellas',
  key: 'G',
  capo: 0,
  tuning: 'Standard',
  ...extra,
});
const songWith = (...versions: ReturnType<typeof version>[]) => ({
  [SONG_ID]: { title: 'Agua de estrellas', authors: ['Ana'], song_versions: versions },
});
/** Two versions; the database returns the variant first. */
const SONGS = songWith(
  version(VARIANT_ID, { version_name: 'Circle book', version_kind: 'variant', content_chordpro: '[D]Otra letra' }),
  version(ORIGINAL_ID, {})
);

/** Asks as a musician, who may transpose; "who may transpose" below covers the other callers. */
const ask = (args: Record<string, unknown>, songs: Record<string, unknown> = SONGS, role: string | null = 'musician') =>
  callSongTool(songs, 'get_song_version', { id: SONG_ID, ...args }, role);

async function answerOf(args: Record<string, unknown>, songs: Record<string, unknown> = SONGS) {
  const { isError, text } = await ask(args, songs);
  expect(isError, text).toBe(false);
  return JSON.parse(text);
}

describe('get_song_version', () => {
  it('gives the first version of the song page when no version is asked, as ChordPro', async () => {
    expect(await answerOf({})).toEqual({
      id: SONG_ID,
      title: 'Agua de estrellas',
      versionId: ORIGINAL_ID,
      versionName: 'Standard',
      kind: 'original',
      format: 'chordpro',
      key: 'G',
      capo: 0,
      tuning: 'Standard',
      hasChords: true,
      semitones: 0,
      content: '[G]Agua de las es[C]trellas',
    });
  });

  it('gives the version that is asked', async () => {
    expect(await answerOf({ versionId: VARIANT_ID })).toMatchObject({
      versionId: VARIANT_ID,
      versionName: 'Circle book',
      content: '[D]Otra letra',
    });
  });

  it('turns chords written above the lyrics into ChordPro, as the song page reads them', async () => {
    const songs = songWith(version(ORIGINAL_ID, { content_chordpro: 'G     C\r\nAgua de luz' }));
    expect((await answerOf({}, songs)).content).toBe('[G]Agua d[C]e luz');
  });

  it.each([
    ['a song the session cannot see', {}, {}, 'not found: song'],
    ['a version the song does not have (no fallback to another one)', { versionId: ELSEWHERE_ID }, SONGS, 'not found: song version'],
    ['a song without versions', {}, songWith(), 'not found: song version'],
  ])('answers "not found" for %s', async (_name, args, songs, text) => {
    expect(await ask(args, songs)).toEqual({ isError: true, text });
  });

  it.each([
    ['id', { id: 'x' }],
    ['versionId', { versionId: '1 or 1=1' }],
  ])('refuses a %s that is not a UUID', async (field, args) => {
    const { isError, text } = await ask(args);
    expect(isError).toBe(true);
    expect(text).toMatch(new RegExp(`Input validation error.*${field}`, 's'));
  });
});

describe('get_song_version with the old id of a linked song', () => {
  const OLD_ID = '55555555-5555-5555-5555-555555555555';
  const askOld = (args: Record<string, unknown>, songs: Record<string, unknown> = SONGS) =>
    callSongTool(songs, 'get_song_version', { id: OLD_ID, ...args }, null, { [OLD_ID]: SONG_ID });

  it.each([
    ['the first version', {}, ORIGINAL_ID],
    ['the version that is asked', { versionId: VARIANT_ID }, VARIANT_ID],
  ])('gives %s of the song it was linked into, as get_song does', async (_name, args, versionId) => {
    const { isError, text } = await askOld(args);
    expect(isError, text).toBe(false);
    expect(JSON.parse(text)).toMatchObject({ id: SONG_ID, redirectedFrom: OLD_ID, versionId });
  });

  it('answers "not found" when the session cannot see the song it was linked into', async () => {
    expect(await askOld({}, {})).toEqual({ isError: true, text: 'not found: song' });
  });
});

/** A song with every notation the formats have to deal with. */
const FULL = `{title: Agua de estrellas}
{key: G}
{c: Intro}
[G] [C] [D]

{start_of_chorus}
[G]Agua de las es[C]trellas
{start_of_repeat}
[Am]ven a [D7]mí
{end_of_repeat: x2}
{end_of_chorus}

[Bridge]
Em     C
Lluvia fina
{start_of_tab}
e|--0--3--|
{end_of_tab}
G  C  D`;
const full = songWith(version(ORIGINAL_ID, { content_chordpro: FULL }));

describe('get_song_version with a format', () => {
  it('"text" puts every chord above the syllable it belongs to, without directives', async () => {
    const answer = await answerOf({ format: 'text' }, full);
    expect(answer.format).toBe('text');
    expect(answer.content).toBe(
      [
        'Intro',
        'G C D',
        '',
        'Chorus',
        'G             C',
        'Agua de las estrellas',
        '   Am    D7',
        '‖: ven a mí :‖ ×2',
        '',
        'Bridge',
        'Em     C',
        'Lluvia fina',
        '',
        // The song page shows no tablature, so neither does "text"; "chordpro" keeps it.
        'G  C  D',
      ].join('\n')
    );
  });

  it('"lyrics-only" has no chords, no directives and no tablature', async () => {
    const answer = await answerOf({ format: 'lyrics-only' }, full);
    expect(answer.format).toBe('lyrics-only');
    expect(answer.content).toBe(
      ['Intro', '', 'Chorus', 'Agua de las estrellas', '‖: ven a mí :‖ ×2', '', 'Bridge', 'Lluvia fina'].join('\n')
    );
  });

  it.each([
    ['chords and a tablature block', '[G] [C]\n{start_of_tab}\ne|--0--3--|\n{end_of_tab}', ''],
    ['nothing but a tablature block', '{sot}\ne|--0--3--|\nB|--1-----|\n{eot}', ''],
    ['a chord grid', '[G] [C]\n{start_of_grid}\n| G . . . | C . . . |\n{end_of_grid}', ''],
    ['a tablature that is never closed', 'antes\n{sot}\ne|--0--|\n\ndespues', 'antes\n\ndespues'],
    ['tablature without directives', 'uno\ne|--0--3h5p3--|\nG#|--1/3~--(2)--| x2\ndos', 'uno\ndos'],
    // The chord line is merged into the tablature line when the text is read as ChordPro.
    ['chords written above a tablature line', 'G    C\ne|--0--3--|\nuno', 'uno'],
    ['a block inside a stanza', 'uno\n{sot}\ne|--0--|\n{eot}\ndos', 'uno\ndos'],
    ['a chord in a comment', '{c: [Am] soft}\nuno', 'soft\nuno'],
    ['a comment of chords only', '{c: [Am] [G]}\n{ci: [Am] D G}\nuno', 'uno'],
    ['a chord in a section label', '{soc: Chorus [A7/C7]}\nuno\n{eoc}', 'Chorus\nuno'],
    ['a bracketed word that is no chord', '{c: softly [x2]}\nuno', 'softly [x2]\nuno'],
  ])('"lyrics-only" gives no chord or tablature for %s', async (_name, content_chordpro, expected) => {
    const songs = songWith(version(ORIGINAL_ID, { content_chordpro }));
    expect((await answerOf({ format: 'lyrics-only' }, songs)).content).toBe(expected);
  });

  it.each([
    [
      'a later block of the same kind',
      'uno\n{sot}\ne|--0--|\n\nletra perdida\n{sot}\ne|--1--|\n{eot}\ndos',
      'uno\n\nletra perdida\ndos',
    ],
    [
      'a later block of the other kind',
      'uno\n{sot}\ne|--0--|\n\nletra perdida\n{sog}\n| G . |\n{eog}\ndos',
      'uno\n\nletra perdida\ndos',
    ],
    ['the end of the other kind', 'uno\n{sot}\ne|--0--|\n\nletra perdida\n{eog}\ndos', 'uno\n\nletra perdida\n\ndos'],
  ])(
    '"lyrics-only" keeps the words between a tablature that is never closed and %s',
    async (_name, content_chordpro, expected) => {
      const songs = songWith(version(ORIGINAL_ID, { content_chordpro }));
      expect((await answerOf({ format: 'lyrics-only' }, songs)).content).toBe(expected);
    }
  );

  it.each([
    ['a chord grid without directives', 'uno\n| G . . . | C . . . |\ndos', 'uno\ndos'],
    ['a chord grid that is never closed', 'uno\n{sog}\n| G . . . | C . . . |\n\ndos', 'uno\n\ndos'],
    ['grid rows with repeats and a note', 'uno\n|: Am7 / / / | % :| x2\n|| D/F# . | N.C. . || (twice)\ndos', 'uno\ndos'],
    ['a grid with chords in brackets', 'uno\n| [G] . . . | [C] . . . |\ndos', 'uno\ndos'],
    ['chords written above a grid row', 'G    C\n| . . | . . |\nuno', 'uno'],
    ['a muted string written as X', 'uno\nE|--X--3--|\ndos', 'uno\ndos'],
    ['words after a tablature line', 'uno\ne|--0--3--| (repeat)\nB|--1--| let ring\ndos', 'uno\ndos'],
  ])('"lyrics-only" gives no grid or tablature row for %s', async (_name, content_chordpro, expected) => {
    const songs = songWith(version(ORIGINAL_ID, { content_chordpro }));
    expect((await answerOf({ format: 'lyrics-only' }, songs)).content).toBe(expected);
  });

  it.each(['| Agua de luz |', '|: ven a mí :| (dos veces)', '| A mí . . . |', '|-- Am I the river --|', 'Agua . . . luz'])(
    '"lyrics-only" keeps the sung line "%s"',
    async (line) => {
      const songs = songWith(version(ORIGINAL_ID, { content_chordpro: `uno\n${line}\ndos` }));
      expect((await answerOf({ format: 'lyrics-only' }, songs)).content).toBe(`uno\n${line}\ndos`);
    }
  );

  it('shows no chord row for a version without chords', async () => {
    const songs = songWith(version(ORIGINAL_ID, { content_chordpro: 'Agua de luz [x2]\n\nLuz de agua' }));
    expect(await answerOf({ format: 'text' }, songs)).toMatchObject({
      hasChords: false,
      content: 'Agua de luz\n\nLuz de agua',
    });
  });

  it('refuses an unknown format', async () => {
    const { isError, text } = await ask({ format: 'pdf' });
    expect(isError).toBe(true);
    expect(text).toMatch(/Input validation error.*format/s);
  });
});

describe('get_song_version with transpose', () => {
  const songIn = (content_chordpro: string, key: string | null = 'G') =>
    songWith(version(ORIGINAL_ID, { content_chordpro, key }));
  const GCD = songIn('{key: G}\n[G]uno [C]dos [D]tres');

  it.each([
    ['a target key', 'A'],
    ['semitones', 2],
  ])('moves chords, key and {key:} directive by %s', async (_name, transpose) => {
    expect(await answerOf({ transpose }, GCD)).toMatchObject({
      key: 'A',
      semitones: 2,
      content: '{key: A}\n[A]uno [D]dos [E]tres',
    });
  });

  it('takes the shorter way to a key and spells it as the reader does (flats in F)', async () => {
    expect(await answerOf({ transpose: 'F' }, GCD)).toMatchObject({
      key: 'F',
      semitones: -2,
      content: '{key: F}\n[F]uno [Bb]dos [C]tres',
    });
  });

  it('gives the same chords as the song page for the same shift', async () => {
    const content = '[G]a [A7/C7]b [B♭]c [D/F#]d [N.C.]e [Chorus]';
    const answer = await answerOf({ transpose: 3 }, songIn(content));
    expect(answer.content).toBe(transposeChordPro(content, 3, { key: 'G' }));
  });

  it('transposes chords written above the lyrics, also in "text"', async () => {
    const songs = songIn('G     C\nAgua de luz');
    expect((await answerOf({ transpose: 'A', format: 'text' }, songs)).content).toBe('A     D\nAgua de luz');
  });

  it.each([
    ['a minor key', 'Em', 'Am', '[Am]a', 5],
    ['a key with sharps and flats', 'Bb', 'C#', '[Eb]a', 3],
  ])('moves from %s', async (_name, key, transpose, content, semitones) => {
    const chord = key === 'Em' ? '[Em]a' : '[C]a';
    expect(await answerOf({ transpose }, songIn(chord, key))).toMatchObject({ content, semitones });
  });

  it('reads the key from the {key:} directive when the version has none stored', async () => {
    expect(await answerOf({ transpose: 'A' }, songIn('{key: G}\n[G]a', null))).toMatchObject({
      key: 'A',
      content: '{key: A}\n[A]a',
    });
  });

  it.each([
    ['without a key', null, '[G]a', 'A', /no key.*semitones/],
    ['whose key it cannot read', 'Do mayor', '[G]a', 'A', /no key.*semitones/],
    ['in a minor key, to a major one', 'Em', '[Em]a', 'A', /minor.*Am/],
    ['in a major key, to a minor one', 'G', '[G]a', 'Am', /major.*A\b/],
  ])('refuses a target key for a version %s', async (_name, key, content, transpose, why) => {
    const { isError, text } = await ask({ transpose }, songIn(content, key));
    expect(isError).toBe(true);
    expect(text).toMatch(/^invalid input: /);
    expect(text).toMatch(why);
  });

  it('still moves a version without a key by semitones', async () => {
    expect(await answerOf({ transpose: -2 }, songIn('[G]a', null))).toMatchObject({ key: null, content: '[F]a' });
  });

  it('leaves a version without chords as it is', async () => {
    expect(await answerOf({ transpose: 'A' }, songIn('Agua de luz', null))).toMatchObject({
      hasChords: false,
      semitones: 0,
      content: 'Agua de luz',
    });
  });

  it.each([['H'], ['A major'], [12], [-12], [1.5]])('refuses transpose %s', async (transpose) => {
    const { isError, text } = await ask({ transpose }, GCD);
    expect(isError).toBe(true);
    expect(text).toMatch(/Input validation error.*transpose/s);
  });
});

describe('get_song_version with a capo', () => {
  const songWithCapo = (capo: number | null, content_chordpro = '[G]uno [C]dos [D]tres') =>
    songWith(version(ORIGINAL_ID, { content_chordpro, capo }));

  it.each([
    ['a capo on a song without one: lower shapes', 0, { capo: 2 }, '[F]uno [Bb]dos [C]tres', 2, -2],
    ['a key and a capo: the shapes to play in that key', 0, { capo: 2, transpose: 'A' }, '[G]uno [C]dos [D]tres', 2, 0],
    ['no capo on a song written for one: higher shapes', 2, { capo: 0 }, '[A]uno [D]dos [E]tres', 0, 2],
    ['transpose alone: the stored capo stays, as on the song page', 2, { transpose: 2 }, '[A]uno [D]dos [E]tres', 2, 2],
    ['a sum of more than an octave', 7, { capo: 0, transpose: 11 }, '[Db]uno [Gb]dos [Ab]tres', 0, 6],
  ])('%s', async (_name, stored, args, content, capo, semitones) => {
    expect(await answerOf(args, songWithCapo(stored))).toMatchObject({ content, capo, semitones });
  });

  // A key asked is the key to hear; the shapes are that key less the capo. Written in G with a capo on 2, it sounds in A.
  it.each([
    ['without the capo', { transpose: 'A', capo: 0 }, 'A', '[A]uno [D]dos [E]tres', 0, 2],
    ['with the capo it has', { transpose: 'A', capo: 2 }, 'G', '[G]uno [C]dos [D]tres', 2, 0],
    ['with the stored capo when none is asked', { transpose: 'A' }, 'G', '[G]uno [C]dos [D]tres', 2, 0],
    ['with the stored capo, in another key', { transpose: 'B' }, 'A', '[A]uno [D]dos [E]tres', 2, 2],
    ['with a capo on another fret', { transpose: 'A', capo: 4 }, 'F', '[F]uno [Bb]dos [C]tres', 4, -2],
  ])('gives the shapes that sound in the key asked on a song stored with a capo, %s', async (_name, args, key, content, capo, semitones) => {
    expect(await answerOf(args, songWithCapo(2))).toMatchObject({ key, content, capo, semitones });
  });

  it('names the new fret in the {capo:} directive', async () => {
    const answer = await answerOf({ capo: 4 }, songWithCapo(2, '{capo: 2}\n[G]uno'));
    expect(answer).toMatchObject({ content: '{capo: 4}\n[F]uno', capo: 4, key: 'F' });
  });

  it.each([[0], [null]])('takes the capo from the {capo:} directive when the stored one is %s', async (stored) => {
    const songs = songWithCapo(stored, '{capo: 2}\n[G]uno [C]dos [D]tres');
    expect(await answerOf({}, songs)).toMatchObject({ capo: 2, semitones: 0 });
    expect(await answerOf({ capo: 0 }, songs)).toMatchObject({
      capo: 0,
      semitones: 2,
      content: '{capo: 0}\n[A]uno [D]dos [E]tres',
    });
    expect(await answerOf({ transpose: 'A' }, songs)).toMatchObject({ capo: 2, key: 'G', semitones: 0 });
  });

  it('reads no capo from a {capo:} directive that names no fret', async () => {
    expect(await answerOf({}, songWithCapo(null, '{capo: none}\n[G]uno'))).toMatchObject({ capo: 0 });
  });

  it('leaves the capo of a version without chords', async () => {
    expect(await answerOf({ capo: 3 }, songWithCapo(null, 'Agua de luz'))).toMatchObject({ capo: 0, semitones: 0 });
  });

  it.each([[-1], [12], [1.5]])('refuses capo %s', async (capo) => {
    const { isError, text } = await ask({ capo });
    expect(isError).toBe(true);
    expect(text).toMatch(/Input validation error.*capo/s);
  });
});

describe('get_song_version with a song text that is not clean ChordPro', () => {
  const songs = (content_chordpro: string) => songWith(version(ORIGINAL_ID, { content_chordpro }));

  it.each([
    // "text" keeps the chords where they are written; they cannot be set above the words.
    ['text', '[G]uno [C dos\ntres'],
    ['lyrics-only', 'uno  dos\ntres'],
  ])('still gives the words of a song with a bracket left open, as "%s"', async (format, expected) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect((await answerOf({ format }, songs('{soc}\n[G]uno [C dos\ntres\n{eoc}'))).content).toBe(expected);
    } finally {
      vi.restoreAllMocks();
    }
  });

  it('keeps the words after a tablature that is never closed', async () => {
    const { content } = await answerOf({ format: 'lyrics-only' }, songs('antes\n{sot}\ne|--0--|\n\ndespues'));
    expect(content).toContain('despues');
  });
});

describe('get_song_version: who may transpose', () => {
  const GCD = songWith(version(ORIGINAL_ID, { content_chordpro: '[G]uno [C]dos [D]tres' }));
  /** null is a caller without a token. */
  const others = [null, 'member', 'gatekeeper'];

  it.each(['musician', 'expert', 'admin'])('lets the role "%s" transpose and set a capo', async (role) => {
    expect((await ask({ transpose: 2 }, GCD, role)).isError).toBe(false);
    expect((await ask({ capo: 2 }, GCD, role)).isError).toBe(false);
  });

  it.each(others.flatMap((role) => [[role, { transpose: 2 }], [role, { transpose: 'A' }], [role, { capo: 2 }]] as const))(
    'refuses the caller with role %s who asks %j',
    async (role, args) => {
      expect(await ask(args, GCD, role)).toEqual({
        isError: true,
        text: 'forbidden: transpose and capo are for musicians, experts and admins; leave them out to get the song as stored',
      });
    }
  );

  it('does not tell a refused caller whether the song exists', async () => {
    expect((await ask({ transpose: 2 }, {}, 'member')).text).toMatch(/^forbidden: /);
  });

  it.each(others)('gives the caller with role %s the song as stored, in every format', async (role) => {
    for (const format of ['chordpro', 'text', 'lyrics-only']) {
      const { isError, text } = await ask({ format }, GCD, role);
      expect(isError, text).toBe(false);
    }
  });
});
