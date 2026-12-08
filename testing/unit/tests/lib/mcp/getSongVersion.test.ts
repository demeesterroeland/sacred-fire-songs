// Story 8.1.6 (#712): get_song_version, through the endpoint with the SDK client.
import { describe, expect, it } from 'vitest';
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

const ask = (args: Record<string, unknown>, songs: Record<string, unknown> = SONGS) =>
  callSongTool(songs, 'get_song_version', { id: SONG_ID, ...args });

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
