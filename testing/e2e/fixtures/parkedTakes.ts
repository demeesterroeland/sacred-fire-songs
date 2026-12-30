import type pg from 'pg';
import { withDbLock } from './database';
import { PARKED_TAKES_SONG_ID } from './ids';
import { ROLES } from './roles';

/**
 * #838: "the first song has no recordings" while the seeded takes of that song are kept. They wait on a private song
 * of the admin. Each origin version gets its own version there, with the origin's id as its name, so the way back is
 * in the database and takes left behind by a killed worker can still return.
 */
async function restoreParkedTakes(db: pg.Client): Promise<void> {
  await db.query(
    `UPDATE public.user_recordings r SET song_version_id = origin.id
       FROM public.song_versions parked JOIN public.song_versions origin ON origin.id::text = parked.version_name
      WHERE parked.id = r.song_version_id AND parked.composition_id = $1`,
    [PARKED_TAKES_SONG_ID]
  );
  // Deleting the song deletes its versions and their takes: only when every take is back.
  await db.query(
    `DELETE FROM public.compositions c WHERE c.id = $1 AND NOT EXISTS (
       SELECT 1 FROM public.user_recordings r JOIN public.song_versions v ON v.id = r.song_version_id
        WHERE v.composition_id = c.id)`,
    [PARKED_TAKES_SONG_ID]
  );
}

async function parkTakes(db: pg.Client, songId: string): Promise<void> {
  await db.query(
    `INSERT INTO public.compositions (id, title, original_author, owner_id, is_public, created_at)
     SELECT $1::uuid, 'E2E Parked Takes', 'E2E Author', p.id, false, '2020-01-01' FROM public.profiles p WHERE p.email = $2
     ON CONFLICT (id) DO NOTHING`,
    [PARKED_TAKES_SONG_ID, ROLES.admin.email]
  );
  await db.query(
    `INSERT INTO public.song_versions (composition_id, version_name, content_chordpro)
     SELECT $1::uuid, v.id::text, '{title: E2E}' FROM public.song_versions v
      WHERE v.composition_id = $2 AND EXISTS (SELECT 1 FROM public.user_recordings r WHERE r.song_version_id = v.id)`,
    [PARKED_TAKES_SONG_ID, songId]
  );
  await db.query(
    `UPDATE public.user_recordings r SET song_version_id = parked.id
       FROM public.song_versions origin JOIN public.song_versions parked ON parked.version_name = origin.id::text
      WHERE origin.id = r.song_version_id AND origin.composition_id = $2 AND parked.composition_id = $1`,
    [PARKED_TAKES_SONG_ID, songId]
  );
}

const LOCK = 'e2e-parked-takes';

/** Run `fn` while the song has no takes of anyone. One caller at a time: desktop and mobile use the same song. */
export function withoutTakes<T>(songId: string, fn: (db: pg.Client) => Promise<T>): Promise<T> {
  return withDbLock(LOCK, async (db) => {
    await restoreParkedTakes(db);
    try {
      await parkTakes(db, songId);
      return await fn(db);
    } finally {
      await restoreParkedTakes(db);
    }
  });
}

/** For testing/e2e/global-teardown.ts: put back what a killed worker left parked. */
export const restoreLeftoverTakes = () => withDbLock(LOCK, restoreParkedTakes);
