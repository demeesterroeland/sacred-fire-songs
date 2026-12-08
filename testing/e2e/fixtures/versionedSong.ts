import { localClient } from '../../../scripts/db/lib/localDatabase.mjs';
import type { Page } from '@playwright/test';
import { openSongControls } from './songControls';
import { ROLES } from './roles';
import { VALIDATION_2_FIXTURE_IDS as IDS } from './ids';

/**
 * One public song with a very long title, two versions (the second has section labels only) and two recordings of the
 * member. Fixed ids, removed by testing/e2e/global-teardown.ts. Seeding again is harmless, so several specs can use it.
 */
export const VERSIONED_SONG = IDS;
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';
export const LONG_TITLE =
  "E2E Validation 2 Grandmother's Song of the Thousand Rivers That Flow Together Toward the Ocean of Forgiveness";
const LINES = Array.from({ length: 60 }, (_, i) => `[E]Fire number ${i + 1} in the [A]night`).join('\n');
const LABEL_LINES = Array.from({ length: 60 }, (_, i) => `Fire number ${i + 1} in the night`).join('\n');

export async function seedVersionedSong(): Promise<void> {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    await client.query(
      `INSERT INTO public.compositions (id, title, original_author, is_public, has_chords, has_melody)
       VALUES ($1, $2, 'E2E Author', true, true, false)
       ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, is_public = true, has_chords = true, has_melody = false`,
      [IDS.song, LONG_TITLE],
    );
    for (const [id, name, content, created] of [
      [IDS.original, 'Original', `{key: E}\n${LINES}`, '2026-01-01T00:00:00Z'],
      [IDS.simplified, 'Simplified', `[Verse]\n${LABEL_LINES}\n[Chorus]\nRise up now\n[Bridge]\nStay with me\n[Coda]\nSlowly home`, '2026-01-02T00:00:00Z'],
    ]) {
      await client.query(
        `INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, key, created_at)
         VALUES ($1, $2, $3, $4, 'E', $5)
         ON CONFLICT (id) DO UPDATE SET version_name = EXCLUDED.version_name, content_chordpro = EXCLUDED.content_chordpro, created_at = EXCLUDED.created_at`,
        [id, IDS.song, name, content, created],
      );
    }
    // A recording of the member on the Original (the first version).
    await client.query(
      `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, is_public)
       SELECT $1::uuid, p.id, $2::uuid, 'E2E Validation 2 Recording', p.id::text || '/e2e-validation-2/' || $1::text || '.webm', false
         FROM public.profiles p WHERE p.email = $3
       ON CONFLICT (id) DO NOTHING`,
      [IDS.recording, IDS.original, ROLES.member.email],
    );
    await client.query(
      `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path, is_public, singer_consent_confirmed)
       SELECT $1::uuid, p.id, $2::uuid, 'E2E Validation 2 Public Recording', p.id::text || '/e2e-validation-2/' || $1::text || '.webm', true, true
         FROM public.profiles p WHERE p.email = $3
       ON CONFLICT (id) DO UPDATE SET is_public = true, singer_consent_confirmed = true`,
      [IDS.publicRecording, IDS.original, ROLES.member.email],
    );
  } finally {
    await client.end();
  }
}

/** Song controls open, English, and the reader preferences of an earlier test forgotten. */
export async function prepareEnglishReader(page: Page): Promise<void> {
  await openSongControls(page);
  await page.addInitScript(() => {
    localStorage.setItem('sacred-fire-songs-locale', 'en');
    localStorage.removeItem('sacred-fire-songs-reader');
  });
}
