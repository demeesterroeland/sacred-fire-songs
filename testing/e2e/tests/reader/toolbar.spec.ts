import { test, expect, type Page } from '@playwright/test';
import { openSongControls } from '../../fixtures/songControls';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import { DEFAULT_LYRIC_STEP, LYRIC_STEPS } from '../../../../lib/design/tokens';

/**
 * Story 6.1.6 / G2.1 (#390): `Chords · A− · A+` reader toolbar under the song title.
 * Gherkin: testing/bdd/features/reader/reader-toolbar.feature (@e2e).
 */
const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

test.use({ viewport: { width: 390, height: 844 } });

let songId = '';

test.beforeAll(async () => {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    // A fixed seed song (ANCHOR_SONGS in scripts/db/random-seeder.mjs) with four chord lines.
    // The other songs are random: the first one by title can have a single lyric line.
    const { rows } = await client.query<{ id: string }>(
      `SELECT id FROM public.compositions WHERE is_public AND title = 'Danza del Cielo Curandero'`,
    );
    songId = rows[0]?.id ?? '';
  } finally {
    await client.end();
  }
});

const lyricPx = (page: Page) =>
  page.getByTestId('lyric').first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));

test.beforeEach(async ({ page }) => {
  await openSongControls(page);
  // #697: fail, never skip, on a seed gap: a skipped spec reads as green.
  expect(songId, 'the seed song is missing (run: npx supabase db reset)').not.toBe('');
  // Start every test from the defaults on this device, in English.
  await page.goto(`/songs/${songId}`);
  await page.evaluate(() => {
    localStorage.setItem('sacred-fire-songs-locale', 'en');
    localStorage.removeItem('sacred-fire-songs-reader');
  });
  await page.reload();
  await expect(page.getByTestId('reader-toolbar')).toBeVisible();
});

test('Text size persists across reload', { tag: '@scenario:6.1.6-text-size-persists-across-reload' }, async ({ page }) => {
  const toolbar = page.getByTestId('reader-toolbar');
  await expect.poll(() => lyricPx(page)).toBe(LYRIC_STEPS[DEFAULT_LYRIC_STEP]);

  const larger = toolbar.getByRole('button', { name: 'Larger text' });
  await larger.click();
  await larger.click();
  await expect.poll(() => lyricPx(page)).toBe(LYRIC_STEPS[DEFAULT_LYRIC_STEP + 2]);

  await page.reload();
  await expect(page.getByTestId('reader-toolbar')).toBeVisible();
  await expect.poll(() => lyricPx(page)).toBe(LYRIC_STEPS[DEFAULT_LYRIC_STEP + 2]);

  // Every toolbar control is at least 44 px tall.
  const heights = await toolbar.locator('button').evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().height),
  );
  expect(heights.length).toBeGreaterThanOrEqual(3); // Chords, A−, A+: the loop below must not run zero times
  for (const height of heights) expect(height).toBeGreaterThanOrEqual(44);
});

test('Chords off hides the chord layer without merging lines', { tag: '@scenario:6.1.6-chords-off-hides-chord-layer' }, async ({ page }) => {
  const lines = page.getByTestId('lyric-line');
  const before = await lines.count();
  expect(before).toBeGreaterThan(0);
  await expect(page.getByTestId('chord').first()).toBeVisible();

  const sw = page.getByTestId('reader-toolbar').getByRole('switch', { name: 'Chords' });
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'false');

  await expect(page.getByTestId('chord')).toHaveCount(0);
  await expect(page.getByTestId('song-display')).toHaveAttribute('data-chords', 'off');
  await expect(lines).toHaveCount(before);

  // Distinct lyric lines still sit on distinct rows.
  const tops = await lines.evaluateAll((els) => els.slice(0, 6).map((el) => el.getBoundingClientRect().top));
  expect(tops.length).toBeGreaterThan(1); // one line would compare nothing
  for (let i = 1; i < tops.length; i++) expect(tops[i]).toBeGreaterThan(tops[i - 1]);
});
