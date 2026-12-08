/**
 * The seeded song catalogue as the `@seed` scenarios of testing/bdd/features/songs/song.feature read it
 * (Chore 10.1.16, #799).
 *
 * Two kinds of songs (scripts/db/random-seeder.mjs): the deterministic "anchor" songs and the randomly generated
 * ones. Shapes are looked up in the whole catalogue; shares ("about 30%") are rules of the random generator, so
 * they are counted over the generated songs only, where the hand-made anchors cannot skew them. Everything reads
 * through the scenario's rolled-back connection, and an empty database fails instead of passing.
 */
import assert from 'node:assert/strict';
import { ANCHOR_SONGS } from '../../../scripts/db/random-seeder.mjs';
import { seedDb } from './db';

/** The seeded test accounts (the Background table of song.feature). */
export const ACCOUNTS = {
  admin: 'admin@sfs.example',
  musician: 'expert@sfs.example',
  member: 'member@sfs.example',
  gatekeeper: 'gatekeeper@sfs.example',
} as const;

export interface SeededVersion {
  id: string;
  name: string | null;
  content_chordpro: string | null;
  melody_notation: string | null;
  key: string | null;
  capo: number | null;
  tuning: string | null;
  youtube_url: string | null;
  spotify_url: string | null;
  soundcloud_url: string | null;
}

export interface SeededCategory {
  slug: string;
  name: string;
  emoji: string | null;
  parentSlug: string | null;
}

export interface SeededSong {
  id: string;
  title: string;
  author: string | null;
  is_public: boolean;
  owner: string | null;
  has_chords: boolean;
  has_melody: boolean;
  /** Oldest first, as the seeder created them. */
  versions: SeededVersion[];
  categories: SeededCategory[];
  anchor: boolean;
}

/** Every song of the seeded database, newest first. */
export async function seededSongs(): Promise<SeededSong[]> {
  const db = await seedDb();
  const { rows } = await db.query<Omit<SeededSong, 'anchor'>>(`
    SELECT c.id, c.title, c.original_author AS author, c.is_public, p.email AS owner, c.has_chords, c.has_melody,
      COALESCE((SELECT json_agg(json_build_object(
          'id', v.id, 'name', v.version_name, 'content_chordpro', v.content_chordpro,
          'melody_notation', v.melody_notation, 'key', v.key, 'capo', v.capo, 'tuning', v.tuning,
          'youtube_url', v.youtube_url, 'spotify_url', v.spotify_url, 'soundcloud_url', v.soundcloud_url
        ) ORDER BY v.created_at, v.id) FROM public.song_versions v WHERE v.composition_id = c.id), '[]') AS versions,
      COALESCE((SELECT json_agg(json_build_object(
          'slug', k.slug, 'name', k.name, 'emoji', k.emoji, 'parentSlug', par.slug))
        FROM public.song_category_map m
        JOIN public.categories k ON k.id = m.category_id
        LEFT JOIN public.categories par ON par.id = k.parent_id
        WHERE m.song_id = c.id), '[]') AS categories
    FROM public.compositions c
    LEFT JOIN public.profiles p ON p.id = c.owner_id
    ORDER BY c.created_at DESC, c.id`);

  const missing = new Set(ANCHOR_SONGS.map((a) => `${a.title}\n${a.author}`));
  const songs = rows.map((row) => ({ ...row, anchor: missing.delete(`${row.title}\n${row.author}`) }));
  const titles = [...missing].map((key) => key.split('\n')[0]);
  assert.ok(titles.length === 0, `anchor songs missing from the database: ${titles.join(', ')}. Run: npx supabase db reset`);
  return songs;
}

/** The songs the random generator made (not the anchors). */
export async function generatedSongs(): Promise<SeededSong[]> {
  const songs = (await seededSongs()).filter((s) => !s.anchor);
  assert.ok(songs.length >= 60, `expected at least 60 generated songs, got ${songs.length}`);
  return songs;
}

export async function seededVersions(): Promise<SeededVersion[]> {
  return (await seededSongs()).flatMap((s) => s.versions);
}

export function anchorSong(songs: SeededSong[], title: string): SeededSong {
  const song = songs.find((s) => s.anchor && s.title === title);
  assert.ok(song, `no anchor song "${title}"`);
  return song;
}

/**
 * "About `expected` of them": the share of a random sample, within four standard errors of the generator's
 * probability (about ±15 points at 180 songs, ±26 at 60), and never nothing.
 */
export function assertAbout(count: number, total: number, expected: number, what: string): void {
  const slack = 4 * Math.sqrt((expected * (1 - expected)) / total);
  const share = count / total;
  const percent = (n: number) => `${(n * 100).toFixed(1)}%`;
  assert.ok(count > 0, `no ${what} among ${total} songs`);
  assert.ok(
    Math.abs(share - expected) <= slack,
    `${what}: ${count} of ${total} songs is ${percent(share)}, expected ${percent(expected)} ± ${percent(slack)}`
  );
}

/** Words that only the seeded lyrics of one language contain. */
const LYRIC_MARKERS: Record<string, string[]> = {
  Spanish: ['curandero', 'luna llena', 'madre tierra'],
  English: ['mountain top', 'under my feet', 'i am the river'],
  Portuguese: ['coração', 'eu canto a canção'],
  Italian: ['mia nonna'],
  Nahuatl: ['tlazohcamati'],
  Lakota: ['tunkashila'],
};

export function hasLyricsIn(song: SeededSong, language: string): boolean {
  const markers = LYRIC_MARKERS[language];
  assert.ok(markers, `no lyric markers for ${language}`);
  return song.versions.some((v) => {
    const text = (v.content_chordpro ?? '').replace(/\[[^\]]*\]/g, '').toLowerCase();
    return markers.some((m) => text.includes(m));
  });
}
