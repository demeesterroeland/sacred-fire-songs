import { type Locator, type Page } from '@playwright/test';
import { localClient } from '../../../scripts/db/lib/localDatabase.mjs';

/**
 * What the song list shows, against what the database holds: for tests that prove the list is filtered
 * (#838). The oracle is a database query, not the app's own search code.
 */
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

/** The rows of the song list with exactly this title. */
export const listedSong = (page: Page, title: string): Locator =>
  page
    .getByTestId('song-list')
    .getByTestId('song-row')
    .filter({ has: page.getByRole('heading', { name: title, exact: true }) });

/** The ids of the songs in the list, from the link of each row. */
export async function listedSongIds(page: Page): Promise<string[]> {
  const hrefs = await page
    .getByTestId('song-list')
    .locator('[data-testid="song-row"] > a')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  return hrefs.map((href) => href.replace('/songs/', ''));
}

async function ids(sql: string, params: unknown[]): Promise<Set<string>> {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    const { rows } = await client.query<{ id: string }>(sql, params);
    return new Set(rows.map((r) => r.id));
  } finally {
    await client.end();
  }
}

/**
 * Public songs with the term in a title, author, alias, songbook title, translated title, category or lyrics
 * (any version), ignoring case and accents. `term` is plain lower-case ASCII.
 */
export function publicSongIdsContaining(term: string): Promise<Set<string>> {
  return ids(
    `SELECT c.id FROM public.compositions c
      WHERE c.is_public AND translate(lower(concat_ws(' ',
        c.title, c.original_author, array_to_string(c.authors, ' '), array_to_string(c.aliases, ' '),
        (SELECT string_agg(v.content_chordpro, ' ') FROM public.song_versions v WHERE v.composition_id = c.id),
        (SELECT string_agg(s.original_title, ' ') FROM public.song_version_sources s
           JOIN public.song_versions v ON v.id = s.song_version_id WHERE v.composition_id = c.id),
        (SELECT string_agg(t.title, ' ') FROM public.song_translations t WHERE t.composition_id = c.id),
        (SELECT string_agg(concat_ws(' ', cat.name, parent.name), ' ') FROM public.song_category_map m
           JOIN public.categories cat ON cat.id = m.category_id
           LEFT JOIN public.categories parent ON parent.id = cat.parent_id
          WHERE m.song_id = c.id)
      )), 'áàâãäéèêëíìîïóòôõöúùûüñç', 'aaaaaeeeeiiiiooooouuuunc') LIKE '%' || $1 || '%'`,
    [term],
  );
}

/** Every song of one visibility. */
export function songIds(visibility: 'public' | 'private'): Promise<Set<string>> {
  return ids('SELECT id FROM public.compositions WHERE coalesce(is_public, false) = $1', [visibility === 'public']);
}

/** Public songs with this tag. */
export function publicSongIdsWithTag(slug: string): Promise<Set<string>> {
  return ids(
    `SELECT DISTINCT c.id FROM public.compositions c
       JOIN public.song_category_map m ON m.song_id = c.id
       JOIN public.categories cat ON cat.id = m.category_id
      WHERE c.is_public AND cat.slug = $1`,
    [slug],
  );
}

/** Public songs with a tag under the top-level category. */
export function publicSongIdsInCategory(parentSlug: string): Promise<Set<string>> {
  return ids(
    `SELECT DISTINCT c.id FROM public.compositions c
       JOIN public.song_category_map m ON m.song_id = c.id
       JOIN public.categories cat ON cat.id = m.category_id
       JOIN public.categories parent ON parent.id = cat.parent_id
      WHERE c.is_public AND parent.slug = $1`,
    [parentSlug],
  );
}
