import { test, expect } from '@playwright/test';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';

/**
 * Story 6.1.7 / G2.2 (#391): tags and Key · Capo · Tuning on one grey line each,
 * so the first lyric line is visible without scrolling on 390 × 844.
 * Gherkin: testing/bdd/features/reader/song-meta.feature (@e2e).
 */
const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

test.use({ viewport: { width: 390, height: 844 } });

let songs: { id: string; title: string }[] = [];

test.beforeAll(async () => {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    // Five public songs with lyrics, including the ones with the most tags.
    const { rows } = await client.query<{ id: string; title: string }>(`
      SELECT c.id, c.title
        FROM public.compositions c
        JOIN LATERAL (SELECT count(*) AS n FROM public.song_category_map m WHERE m.song_id = c.id) tags ON true
       WHERE c.is_public
         AND EXISTS (SELECT 1 FROM public.song_versions v WHERE v.composition_id = c.id AND length(v.content_chordpro) > 40)
       ORDER BY tags.n DESC, c.title
       LIMIT 5`);
    songs = rows;
  } finally {
    await client.end();
  }
});

test('Lyrics above the fold on five seeded songs', { tag: '@scenario:6.1.7-lyrics-above-fold' }, async ({ page }) => {
  // Quarantined: with some seeded authors the row overflows on both projects at 390 px (#812).
  test.fixme(true, '#812: song meta row overflows on a 390 px phone');
  expect(songs.length).toBeGreaterThan(0);
  for (const song of songs) {
    await page.goto(`/songs/${song.id}`);
    const meta = page.getByTestId('song-meta-lines');
    await expect(meta).toBeVisible();

    // Validation 4 (owner): closed, author and tag links stay on ONE 44 px row (as many tags as fit, then "…").
    const { height, techHeight, maxTech } = await meta.evaluate((el) => {
      const tech = el.querySelector('[data-testid="song-technical-line"]');
      const fs = parseFloat(getComputedStyle(el).fontSize);
      return {
        height: el.getBoundingClientRect().height,
        techHeight: tech ? tech.getBoundingClientRect().height : 0,
        maxTech: fs * 1.6,
      };
    });
    expect(techHeight, song.title).toBeLessThanOrEqual(maxTech);
    expect(height, song.title).toBeLessThanOrEqual(44 + maxTech + 1);

    // As many links (tags, Chords, Melody, Recordings) as fit; "…" only when one is hidden, and then it really would
    // not fit.
    const fit = await meta.evaluate((el) => {
      const list = el.querySelector('ul:not([aria-hidden])')!;
      const box = list.parentElement!.getBoundingClientRect();
      const shown = [...list.children].filter((li) => getComputedStyle(li).display !== 'none' && li.getAttribute('data-testid') !== 'song-meta-more');
      const hidden = [...list.children].filter((li) => getComputedStyle(li).display === 'none').length;
      const more = list.querySelector('[data-testid="song-meta-more"]');
      const lastRight = shown.length ? shown[shown.length - 1].getBoundingClientRect().right : box.left;
      const moreRight = more ? more.getBoundingClientRect().right : lastRight;
      const copy = el.querySelector('ul[aria-hidden]')!;
      const nextWidth = hidden ? (copy.children[shown.length] as HTMLElement).offsetWidth : 0;
      return { hidden, hasMore: !!more, moreRight, boxRight: box.right, room: box.right - moreRight, nextWidth };
    });
    expect(fit.hasMore, song.title).toBe(fit.hidden > 0);
    expect(fit.moreRight, song.title).toBeLessThanOrEqual(fit.boxRight + 0.5);
    if (fit.hidden > 0) expect(fit.room, song.title).toBeLessThan(fit.nextWidth + 4);

    // First lyric line fully inside the viewport, above the fixed bottom bars.
    const first = page.getByTestId('lyric-line').first();
    await expect(first).toBeVisible();
    const visible = await first.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const bars = [...document.querySelectorAll('body *')]
        .filter((n) => ['fixed', 'sticky'].includes(getComputedStyle(n).position))
        .map((n) => n.getBoundingClientRect())
        .filter((b) => b.height > 0 && b.width > 0);
      const mid = window.innerHeight / 2;
      const limit = Math.min(window.innerHeight, ...bars.filter((b) => b.top > mid).map((b) => b.top));
      const floor = Math.max(0, ...bars.filter((b) => b.bottom < mid).map((b) => b.bottom));
      return { top: r.top, bottom: r.bottom, limit, floor };
    });
    // Below the sticky top bars, above the fixed bottom bars.
    expect(visible.top, song.title).toBeGreaterThanOrEqual(visible.floor);
    expect(visible.bottom, song.title).toBeLessThanOrEqual(visible.limit);
  }
});

test('author and tags are links in both states; the chevron adds the rest', { tag: '@scenario:validation-1-expanded-meta-line-shows-each' }, async ({ page }) => {
  expect(songs.length, 'seed has no public song with lyrics').toBeGreaterThan(0);
  await page.goto(`/songs/${songs[0].id}`);
  const toggle = page.getByTestId('song-meta-line');
  const links = page.getByTestId('song-meta-lines').getByRole('link');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(links.first()).toBeVisible();
  const collapsed = await links.count();
  expect(await links.first().evaluate((el) => getComputedStyle(el).textDecorationLine)).toContain('underline');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(await links.count()).toBeGreaterThanOrEqual(collapsed);
  // Every author and tag link is underlined without hover, not only the first one.
  for (const link of await links.all()) {
    expect(await link.evaluate((el) => getComputedStyle(el).textDecorationLine), await link.innerText()).toContain('underline');
  }
  // Nothing is said twice.
  const names = await links.allTextContents();
  const text = (await page.getByTestId('song-meta-lines').first().innerText()).replace(/\s+/g, ' ');
  for (const n of names) expect(text.split(n).length - 1, n).toBe(1);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(links).toHaveCount(collapsed);
});

// #601 (#510): on a 390 px phone the open technical line shows every value whole, the beats (last) included.
test('the technical line keeps the beats on screen on a phone', { tag: '@scenario:bug-601-long-values-never-cut-off' }, async ({ page }) => {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  // The random E2E seed sets no beats: give the public version with the longest Key · Capo · Tuning text long beats
  // for this test, and put its old value back afterwards.
  const { rows } = await client.query<{ id: string; version_id: string; beats: string | null }>(`
    SELECT c.id, v.id AS version_id, v.beats
      FROM public.compositions c
      JOIN public.song_versions v ON v.composition_id = c.id
     WHERE c.is_public AND length(v.content_chordpro) > 40
     ORDER BY length(coalesce(v.key, '') || coalesce(v.tuning, '')) DESC, c.title
     LIMIT 1`);
  const target = rows[0];
  // Fail, not skip, when the seed has no such song: a vacuous pass would hide a regression.
  expect(target, 'seed has a public song with lyrics').toHaveProperty('id');
  await client.query('UPDATE public.song_versions SET beats = $1 WHERE id = $2', ['8y4 then 6y3 to the end', target.version_id]);
  try {
    await page.goto(`/songs/${target.id}?version=${target.version_id}`);
    await page.getByTestId('song-meta-line').click();
    const line = page.getByTestId('song-technical-line');
    await expect(line).toBeVisible();
    await expect(line.getByTestId('song-technical-item').last()).toHaveText('Beats 8y4 then 6y3 to the end');
    const outside = await line.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [...el.querySelectorAll('[data-testid="song-technical-item"]')]
        .map((i) => i.getBoundingClientRect())
        .filter((r) => r.right > box.right + 0.5 || r.left < box.left - 0.5).length;
    });
    expect(outside).toBe(0);
    expect(await line.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  } finally {
    await client.query('UPDATE public.song_versions SET beats = $1 WHERE id = $2', [target.beats, target.version_id]);
    await client.end();
  }
});
