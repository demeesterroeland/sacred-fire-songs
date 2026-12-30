import { localClient } from '../../../scripts/db/lib/localDatabase.mjs';
import { VERSION_LABELS_FIXTURE_IDS as IDS } from './ids';

const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

const BOOKS = [
  [IDS.bookA, 'Songbook A', 'Songbook A, first edition'],
  [IDS.bookB, 'Songbook B', 'Songbook B, second edition'],
  // A long short name still has to fit the phone (the label is cut with an ellipsis, not wrapped).
  [IDS.bookC, 'Songbook C extended community edition', 'Songbook C extended community edition, third printing'],
] as const;

/** The #509 song with its songbook versions. Seeding again is harmless; removed by testing/e2e/global-teardown.ts. */
export async function seedVersionLabels(): Promise<void> {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    await client.query(
      `INSERT INTO public.compositions (id, title, original_author, is_public, has_chords, has_melody)
       VALUES ($1, 'E2E Version Labels Song', 'E2E Author', true, true, false)
       ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, is_public = true`,
      [IDS.song],
    );
    for (const [id, short, title] of BOOKS) {
      await client.query(
        `INSERT INTO public.songbooks (id, title, short_name) VALUES ($1, $2, $3)
         ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, short_name = EXCLUDED.short_name`,
        [id, title, short],
      );
    }
    // Created in an order that is NOT the display order, so the test proves the kind order.
    const versions = [
      [IDS.translation, 'Dutch', 'translation', null, '2026-01-01T00:00:00Z'],
      [IDS.variantC, 'Standard', 'variant', IDS.bookC, '2026-01-03T00:00:00Z'],
      [IDS.variantB, 'Standard', 'variant', IDS.bookB, '2026-01-02T00:00:00Z'],
      [IDS.original, 'Standard', 'original', IDS.bookA, '2026-01-04T00:00:00Z'],
    ] as const;
    for (const [id, name, kind, book, created] of versions) {
      await client.query(
        `INSERT INTO public.song_versions (id, composition_id, version_name, version_kind, content_chordpro, key, created_at)
         VALUES ($1, $2, $3, $4, $5, 'E', $6)
         ON CONFLICT (id) DO UPDATE SET version_name = EXCLUDED.version_name, version_kind = EXCLUDED.version_kind,
           content_chordpro = EXCLUDED.content_chordpro, created_at = EXCLUDED.created_at`,
        [id, IDS.song, name, kind, `[E]Line of ${kind} ${id.slice(-1)}`, created],
      );
      if (book) {
        await client.query(
          `INSERT INTO public.song_version_sources (song_version_id, songbook_id, is_primary) VALUES ($1, $2, true)
           ON CONFLICT (song_version_id, songbook_id) DO NOTHING`,
          [id, book],
        );
      }
    }
  } finally {
    await client.end();
  }
}
