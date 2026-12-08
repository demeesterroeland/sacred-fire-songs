// Story 7.1.1 (D1.1, #551): compositions.has_chords / has_melody are derived in the database. The rule lives in
// SQL (public.fn_has_chords, public.fn_version_has_melody) and in TypeScript (lib/chordProParsing.ts hasChords,
// lib/songs/versionFlags.ts, used by the reader). This parity test feeds one fixture list to both and expects the
// same answers. The SQL runs in an in-memory Postgres (PGlite, WebAssembly): no database to start, so it runs in CI.
import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { describe, expect, it } from 'vitest';
import { hasChords } from '@/lib/chordProParsing';
import { songFlags, versionHasMelody, type VersionFlagSource } from '@/lib/songs/versionFlags';

const MIGRATIONS = path.resolve(process.cwd(), 'supabase/migrations');

/** Of migrations in any order, the newest one that (re)defines public.fn_has_chords. */
function pickRuleMigration(migrations: { name: string; sql: string }[]): string | undefined {
  return [...migrations]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((m) => m.sql)
    .findLast((sql) => /create or replace function public\.fn_has_chords\(/i.test(sql));
}

/** The migration that defines the permanent rule (pure functions only, so PGlite can load it as a whole). */
function ruleMigration(): string | undefined {
  return pickRuleMigration(
    fs
      .readdirSync(MIGRATIONS)
      .filter((f) => f.endsWith('.sql'))
      .map((name) => ({ name, sql: fs.readFileSync(path.join(MIGRATIONS, name), 'utf8') }))
  );
}

const CHORD_SAMPLES = [
  '[Am]Hello [G]world',
  'Hello world',
  '',
  // Section labels in brackets are not chords; real bracketed chords are.
  '[Chorus]\nla la la',
  '[Bridge]\nla',
  '[Coda]\nla',
  '[Ending]\nla',
  '[Chorus]\n[Am]la',
  '[am]la',
  '[Hm]la',
  '[Re]la',
  '[ Am ]la',
  '[C#m7/G#]la',
  '[Dsus4]la',
  '[N.C.]la',
  'text [] and [x]',
  // Alternative chords (Story 6.2.16, #519): "play either". The one-off migration of Nov 6 predates them.
  '[A7/C7]la',
  '[A7/C7/E]la',
  '[A7/C7/E7]la',
  '[C/G7]la',
  '[C6/9]la',
  '[A//B]la',
  '[/A7]la',
  '[A7/]la',
  '[B♭maj7/D♭7]la',
  '[CΔ7/E7]la',
  '[Am7(b9,#11)/C7]la',
  '[Cmaj7/Cmaj7/Cmaj7/Cmaj7/Cmaj7/Cmaj7]la',
  '[AM/FM]la',
  'A7/C7 D\nwords',
  'A7/C7/E G\nwords',
  'AM/FM\nwords',
  'C/G7 Am\nwords',
  'Csus/Dsus words here now\nmore',
  // ♭/♯ and `ma7` (review of PR #802, #695): chords as a musician writes them, in brackets and above the lyrics. `Ama`
  // and `Amma` are words, not chords.
  '[B♭]la',
  '[F♯m7]la',
  '[Cma7]la',
  '[Ama]la',
  '[Amma]la',
  'F♯m  B♭\nwords',
  'Cma7  Fma7\nwords',
  'Cma7/Fma7 D\nwords',
  'B♭/D♭  C\nwords',
  'B♭ words words\nmore',
  'Ama Amma\nwords',
  '[C7alt] F♯  B♭\nwords',
  // A leading BOM and U+0085: JS and SQL must split a line the same way.
  '\uFEFFAm G\nwords',
  'Am\uFEFFG\nwords',
  'Am\u0085G\nwords',
  'Am\u00a0G\nwords',
  'Am\u2003G\nwords',
  '\uFEFF[Am]la',
  '{title: x}\nAm   G   F\nSome words here',
  'C  G/B  Am7\nlyrics follow',
  'G (intro)\nwords',
  '(intro)\nwords',
  '| C | G |\nwords',
  // #799: a bar is neither a chord nor a word, so only the other tokens decide: more than half of them chords.
  '|\nwords',
  '| |\nwords',
  '| some |\nwords',
  '| (x2) |\nwords',
  'C |\nwords',
  '| C | soft |\nwords',
  '| C | G | soft |\nwords',
  '| C | soft words |\nwords',
  '| C | G | soft words |\nwords',
  '| C | G | Am | soft words |\nwords',
  '| A7/C7 | words |\nmore',
  // The other signs of a bar chart are not counted either: double and repeat bars, "%", "N.C." and beat slashes.
  '|: C | G :|\nwords',
  '|| C | G ||\nwords',
  '||: C | G :||\nwords',
  '| C | % |\nwords',
  '| C | N.C. |\nwords',
  '| C | NC |\nwords',
  '| C / | G / |\nwords',
  '||\nwords',
  '|: :|\nwords',
  '| % |\nwords',
  '/ / /\nwords',
  ': C\nwords',
  '|: soft :|\nwords',
  '|: C\nwords',
  'C |soft\nwords',
  'C soft|\nwords',
  'Dsus4 Cadd9\nwords',
  'Just words about a Chord and an A song',
  'A\nB',
  'Gb  Ab\nx',
  '   \n\t\nwords',
  'Am\r\nLyrics',
];

const MELODY_SAMPLES: VersionFlagSource[] = [
  {},
  { youtube_url: 'https://www.youtube.com/watch?v=x' },
  { spotify_url: 'https://open.spotify.com/track/x' },
  { soundcloud_url: 'https://soundcloud.com/x' },
  { melody_notation: 'C D E' },
  { youtube_url: '', spotify_url: '', soundcloud_url: '', melody_notation: '' },
  { youtube_url: null, melody_notation: ' ' },
];

/** Songs as lists of versions: the song-level flags are "any version". */
const SONGS: VersionFlagSource[][] = [
  [],
  [{ content_chordpro: '[Am]Hello [G]world' }, { content_chordpro: 'Hello world' }],
  [{ content_chordpro: 'Hello world' }, { content_chordpro: 'World', melody_notation: 'C D E' }],
  [{ content_chordpro: '[Chorus]\nla' }, { content_chordpro: null, youtube_url: '' }],
  [{ content_chordpro: 'A7/C7 D\nwords', spotify_url: 'https://open.spotify.com/track/x' }],
];

describe('song flags: the SQL rule and the TypeScript rule agree (#551)', () => {
  it('loads the newest migration that redefines the rule, not the first one (review S2 of PR #792)', () => {
    const define = (tag: string) => `-- ${tag}\ncreate or replace function public.fn_has_chords(content text)`;
    const picked = pickRuleMigration([
      { name: '20270101000000_rule_v2.sql', sql: define('v2') },
      { name: '20261206150000_song_flags_rule.sql', sql: define('v1') },
      { name: '20270201000000_other.sql', sql: 'select 1;' },
    ]);
    expect(picked).toBe(define('v2'));
  });

  it('a migration defines the permanent rule public.fn_has_chords', () => {
    expect(ruleMigration(), 'no migration creates public.fn_has_chords(text)').toMatch(/create or replace function public\.fn_has_chords/i);
  });

  it('gives the same answers for chords, melody and whole songs', async () => {
    const sql = ruleMigration();
    expect(sql, 'no migration creates public.fn_has_chords(text)').toMatch(/create or replace function public\.fn_has_chords/i);
    const db = new PGlite();
    try {
      await db.exec(sql!);
      for (const text of CHORD_SAMPLES) {
        const { rows } = await db.query<{ r: boolean }>('select public.fn_has_chords($1) as r', [text]);
        expect(rows[0].r, JSON.stringify(text)).toBe(hasChords(text));
      }
      for (const v of MELODY_SAMPLES) {
        const { rows } = await db.query<{ r: boolean }>('select public.fn_version_has_melody($1, $2, $3, $4) as r', [
          v.youtube_url ?? null,
          v.spotify_url ?? null,
          v.soundcloud_url ?? null,
          v.melody_notation ?? null,
        ]);
        expect(rows[0].r, JSON.stringify(v)).toBe(versionHasMelody(v));
      }
      for (const versions of SONGS) {
        const { rows } = await db.query<{ has_chords: boolean; has_melody: boolean }>(
          `select coalesce(bool_or(public.fn_has_chords(v->>'content_chordpro')), false) as has_chords,
                  coalesce(bool_or(public.fn_version_has_melody(v->>'youtube_url', v->>'spotify_url',
                                                                v->>'soundcloud_url', v->>'melody_notation')), false) as has_melody
             from jsonb_array_elements($1::jsonb) as v`,
          [JSON.stringify(versions)],
        );
        expect(rows[0], JSON.stringify(versions)).toEqual(songFlags(versions));
      }
    } finally {
      await db.close();
    }
    // Starting the in-memory Postgres takes seconds, and more on a busy machine.
  }, 30_000);
});
