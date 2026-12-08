import { test, expect, type Page } from '@playwright/test';
import { openSongControls } from '../../fixtures/songControls';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import { openSongMenu, songMenuButton, songMenuSheet } from '../../fixtures/songMenu';
import { ROLES } from '../../fixtures/roles';

/**
 * Story 6.1.10 / G2.5 (#394): auto-scroll and transpose live in the reader toolbar (phones, 390 px).
 * Gherkin: testing/bdd/features/reader/reader-tools.feature (@e2e). Read-only: seeded public songs only.
 */
const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

test.use({ viewport: { width: 390, height: 844 } });
test.describe.configure({ timeout: 90_000 });

let keyESong = '';
let longSong = '';

test.beforeAll(async () => {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    // A public song in key E whose first chord is E (E + 2 semitones = F#).
    const e = await client.query<{ id: string }>(
      `SELECT c.id FROM public.compositions c
        JOIN public.song_versions v ON v.composition_id = c.id
       WHERE c.is_public AND c.has_chords AND v.key = 'E' AND v.content_chordpro ~ '\\[E\\]'
         AND (SELECT count(*) FROM public.song_versions x WHERE x.composition_id = c.id) = 1
       ORDER BY c.title LIMIT 1`,
    );
    keyESong = e.rows[0]?.id ?? '';
    const l = await client.query<{ id: string }>(
      `SELECT c.id FROM public.compositions c
        JOIN public.song_versions v ON v.composition_id = c.id
       WHERE c.is_public AND c.has_chords AND v.content_chordpro ~ '\\[[A-G]'
         AND (SELECT count(*) FROM public.song_versions x WHERE x.composition_id = c.id) = 1
       ORDER BY length(v.content_chordpro) DESC LIMIT 1`,
    );
    longSong = l.rows[0]?.id ?? '';
  } finally {
    await client.end();
  }
});

async function openSong(page: Page, id: string, opts: { wakeLock?: boolean } = {}) {
  // #697: fail, never skip, on a seed gap (a public one-version chord song; key E for the transpose test).
  expect(id, 'seed has no public chord song of the shape this test needs (run: npx supabase db reset)').not.toBe('');
  await openSongControls(page);
  if (opts.wakeLock) {
    await page.addInitScript(() => {
      const sentinel = { release: async () => {}, addEventListener: () => {} };
      Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => sentinel } });
    });
  }
  await page.goto(`/songs/${id}`);
  await page.evaluate(() => {
    localStorage.setItem('sacred-fire-songs-locale', 'en');
    localStorage.removeItem('sacred-fire-songs-reader');
  });
  await page.reload();
  await expect(page.getByTestId('reader-toolbar')).toBeVisible({ timeout: 20_000 });
}

/**
 * Seeded songs are short. Auto-scroll is only offered when the end of the lyrics is below the fold, so
 * the tests that scroll use a short phone window (the lyrics run below it) and a tall page.
 */
async function makeScrollable(page: Page) {
  await page.setViewportSize({ width: 390, height: 520 });
  await page.evaluate(() => {
    document.body.style.minHeight = '6000px';
  });
  await expect(page.getByTestId('autoscroll-toggle')).toBeVisible();
}

const box = async (page: Page, testId: string) => (await page.getByTestId(testId).boundingBox())!;

test.describe('Musician @story-6.1.10', () => {
  test.use({ storageState: ROLES.musician.storage });

  test('Transpose "+" twice from the toolbar: every chord two semitones higher, key reads F#', { tag: '@scenario:6.1.10-musician-transposes-from-toolbar-phone' }, async ({ page }) => {
    await openSong(page, keyESong);
    await expect(page.getByTestId('song-meta-lines')).toContainText('Key E');
    await expect(page.getByTestId('chord').first()).toHaveText('E');

    // #566: the stepper sits next to the Chords switch in the toolbar (it is not in the ⋮ menu any more).
    const stepper = page.getByTestId('transpose-stepper');
    const up = stepper.getByRole('button', { name: 'Up a semitone' });
    await up.click();
    await up.click();
    await expect(stepper.getByTestId('transpose-value')).toHaveText('+2');

    await expect(page.getByTestId('chord').first()).toHaveText('F#');
    await expect(page.getByTestId('song-meta-lines')).toContainText('Key F#');
    await expect(page.getByTestId('song-meta-lines')).not.toContainText('Key E');

    // Original key restores everything.
    await stepper.getByRole('button', { name: /Original key/ }).click();
    await expect(stepper.getByTestId('transpose-value')).toHaveText('0');
    await expect(page.getByTestId('chord').first()).toHaveText('E');
    await expect(page.getByTestId('song-meta-lines')).toContainText('Key E');
  });

  test('the toolbar keeps 44 px controls inside 390 px (it wraps, never scrolls sideways), clear of the action bar and the lyrics', { tag: '@scenario:6.1.10-row-44-px-controls-does' }, async ({ page }) => {
    await openSong(page, longSong); // 390 x 844: the longest seeded song runs below the fold, so ▶ is offered
    const toolbar = page.getByTestId('reader-toolbar');
    await expect(toolbar.getByRole('switch', { name: 'Chords' })).toBeVisible();
    await expect(toolbar.locator('button', { hasText: 'A−' })).toBeVisible();
    await expect(toolbar.locator('button', { hasText: 'A+' })).toBeVisible();
    await expect(toolbar.getByRole('button', { name: 'Auto-scroll' })).toBeVisible();
    // The ⋮ menu is in the title bar, not in the toolbar.
    const menu = page.getByTestId('song-phone-bar').getByRole('button', { name: 'More actions' });
    await expect(menu).toBeVisible();
    await expect(toolbar.getByRole('button', { name: 'More actions' })).toHaveCount(0);

    const buttons = toolbar.locator('button');
    // Chords · − · + · A− · A+ · Auto-scroll (#566: the stepper joins the row; its value is plain text at 0)
    await expect(buttons).toHaveCount(6);
    const rects = [];
    for (const control of [...(await buttons.all()), menu]) rects.push((await control.boundingBox())!);
    for (const r of rects) {
      expect(r.height).toBeGreaterThanOrEqual(44);
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.x + r.width).toBeLessThanOrEqual(390);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.y + r.height).toBeLessThanOrEqual(844);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

    // At most two lines, and the second one starts only where the first is full. The stepper wraps as one group.
    const row = await toolbar.evaluate((el) => ({
      right: el.getBoundingClientRect().right,
      gap: parseFloat(getComputedStyle(el).columnGap) || 0,
      items: [...el.querySelectorAll(':scope > button, :scope > [role="group"]')].map((item) => {
        const r = item.getBoundingClientRect();
        return { middle: Math.round(r.y + r.height / 2), right: r.right, width: r.width };
      }),
    }));
    expect(row.items).toHaveLength(5); // Chords · stepper · A− · A+ · Auto-scroll
    const lines = [...new Set(row.items.map((item) => item.middle))];
    expect(lines.length).toBeLessThanOrEqual(2);
    const wrapped = row.items.findIndex((item) => item.middle !== lines[0]);
    if (wrapped > 0) {
      const needed = row.items[wrapped - 1].right + row.gap + row.items[wrapped].width;
      expect(needed, 'the first control on line 2 does not fit on line 1').toBeGreaterThan(row.right);
    }

    // At rest the toolbar scrolls with the page and the lyrics start below it.
    await expect(page.getByTestId('reader-toolbar-wrap')).toHaveCSS('position', 'static');
    const t = await box(page, 'reader-toolbar');
    const firstLyric = (await page.getByTestId('lyric-line').first().boundingBox())!;
    expect(firstLyric.y).toBeGreaterThanOrEqual(t.y + t.height - 1);

    // The last line of the song can be read above the action bar. Scrolling down hides the bar
    // (auto-hide is on by default); a short scroll up brings it back, 20 px away from the end.
    const bar = page.getByTestId('song-action-bar');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(bar).toHaveAttribute('data-visible', 'false');
    await page.evaluate(() => window.scrollBy(0, -20));
    await expect(bar).toHaveAttribute('data-visible', 'true');
    await bar.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished))); // slid back into place
    const last = (await page.getByTestId('lyric-line').last().boundingBox())!;
    expect(last.y + last.height - 20).toBeLessThanOrEqual((await box(page, 'song-action-bar')).y + 1);
  });

  test('Auto-scroll: starts, keeps the toolbar under the title bar, pauses on a touch', { tag: '@scenario:6.1.10-auto-scroll-keeps-toolbar-reach' }, async ({ page, hasTouch }) => {
    await openSong(page, longSong);
    await makeScrollable(page);
    const toggle = page.getByTestId('autoscroll-toggle');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    // Faster, so the test does not wait long: open the tools, press Faster twice, close.
    const sheet = await openSongMenu(page);
    await sheet.getByRole('button', { name: 'Faster' }).click();
    await sheet.getByRole('button', { name: 'Faster' }).click();
    await expect(sheet.getByTestId('scroll-speed')).toHaveText('Speed 5 of 5');
    await sheet.getByRole('button', { name: 'Close' }).last().click();

    const before = await page.evaluate(() => window.scrollY);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 15_000 }).toBeGreaterThan(before + 120);

    // Stuck right under the sticky title bar, and not over the action bar.
    // The strip is only stuck once the page has scrolled it up to the title bar: how far that is depends on the
    // song (a few px more or less), so wait for it to arrive instead of sampling after a fixed distance. Then it
    // must stay there while the page keeps scrolling.
    const header = page.getByTestId('sticky-song-title').locator('xpath=ancestor::div[1]'); // the 56 px bar inside the zero-height sticky header
    const gap = async () => {
      const headerBox = (await header.boundingBox())!;
      const wrapBox = await box(page, 'reader-toolbar-wrap');
      return Math.abs(wrapBox.y - (headerBox.y + headerBox.height));
    };
    await expect.poll(gap, { timeout: 15_000 }).toBeLessThan(2);
    await page.waitForTimeout(300);
    expect(await gap()).toBeLessThan(2);
    const wrap = await box(page, 'reader-toolbar-wrap');
    const bar = page.getByTestId('song-action-bar');
    if ((await bar.getAttribute('data-visible')) === 'true') {
      const b = (await bar.boundingBox())!;
      expect(wrap.y + wrap.height).toBeLessThanOrEqual(b.y);
    }

    // Reading controls stay usable while it runs, and a tap on the lyrics pauses it.
    // Touch devices tap (touchstart); the desktop project has no touch, so it presses the mouse (mousedown) - both pause.
    if (hasTouch) await page.touchscreen.tap(200, 300);
    else await page.mouse.click(200, 300);
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    const stopped = await page.evaluate(() => window.scrollY);
    await page.waitForTimeout(600);
    expect(await page.evaluate(() => window.scrollY)).toBe(stopped);
    // The strip goes back to scrolling away with the page.
    await expect(page.getByTestId('reader-toolbar-wrap')).toHaveCSS('position', 'static');
  });

  test('Auto-scroll speed and start/pause from the tools sheet; the speed is remembered', async ({ page }) => {
    await openSong(page, longSong);
    await makeScrollable(page);
    const sheet = await openSongMenu(page);
    await expect(sheet.getByTestId('scroll-speed')).toHaveText('Speed 3 of 5');
    await sheet.getByRole('button', { name: 'Slower' }).click();
    await expect(sheet.getByTestId('scroll-speed')).toHaveText('Speed 2 of 5');
    await sheet.getByRole('button', { name: 'Start' }).click();
    await expect(sheet.getByRole('button', { name: 'Pause' })).toBeVisible();
    // A tap inside the sheet does not pause it.
    await expect(page.getByTestId('autoscroll-toggle')).toHaveAttribute('aria-pressed', 'true');
    await sheet.getByRole('button', { name: 'Pause' }).click();
    await expect(page.getByTestId('autoscroll-toggle')).toHaveAttribute('aria-pressed', 'false');
    await sheet.getByRole('button', { name: 'Close' }).last().click();

    await page.reload();
    await expect(page.getByTestId('reader-toolbar')).toBeVisible();
    await openSongMenu(page);
    await expect(songMenuSheet(page).getByTestId('scroll-speed')).toHaveText('Speed 2 of 5');
  });

  test('shows the stay-awake indicator while the screen lock is held', { tag: '@scenario:6.1.10-stay-awake-indicator' }, async ({ page }) => {
    await openSong(page, longSong, { wakeLock: true });
    await expect(page.getByTestId('stay-awake-indicator')).toBeVisible();
    await expect(page.getByTestId('stay-awake-indicator')).toHaveAttribute('aria-label', 'Screen stays on');
    await openSongMenu(page);
    await expect(page.getByTestId('keep-awake-row')).toContainText('Screen stays on');
    await expect(page.getByRole('switch', { name: 'Screen stays on' })).toHaveAttribute('aria-checked', 'true');
  });
});

test.describe('Member @story-6.1.10', () => {
  test.use({ storageState: ROLES.member.storage });

  test('has auto-scroll but no Transpose', { tag: '@scenario:6.1.10-members-guests-get-auto-scroll' }, async ({ page }) => {
    await openSong(page, longSong);
    await page.setViewportSize({ width: 390, height: 520 });
    await expect(page.getByTestId('autoscroll-toggle')).toBeVisible();
    const sheet = await openSongMenu(page);
    await expect(sheet.getByRole('group', { name: 'Auto-scroll' })).toBeVisible();
    await expect(sheet.getByRole('group', { name: 'Transpose' })).toHaveCount(0);
    await expect(page.getByTestId('transpose-stepper')).toHaveCount(0);
  });
});

test.describe('Guest @story-6.1.10', () => {
  test('has auto-scroll but no Transpose', { tag: '@scenario:6.1.10-members-guests-get-auto-scroll' }, async ({ page }) => {
    await openSong(page, longSong);
    await page.setViewportSize({ width: 390, height: 520 });
    await expect(page.getByTestId('autoscroll-toggle')).toBeVisible();
    await openSongMenu(page);
    await expect(songMenuSheet(page).getByRole('group', { name: 'Transpose' })).toHaveCount(0);
    await expect(page.getByTestId('transpose-stepper')).toHaveCount(0);
  });
});

test.describe('Auto-scroll only when the song does not fit', () => {
  test('a song that fits the screen has no ▶ for a guest, but still the ⋮ menu; shrinking the window brings ▶ back', { tag: '@scenario:validation-1-auto-scroll-follows-size-lyrics' }, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 5000 });
    await openSong(page, longSong);
    await page.setViewportSize({ width: 390, height: 5000 });
    await expect(page.getByTestId('reader-toolbar')).toBeVisible();
    await expect(page.getByTestId('autoscroll-toggle')).toHaveCount(0);
    await expect(songMenuButton(page)).toBeVisible(); // the one ⋮ menu is always there
    // Viewport resize: the end of the lyrics is now below the fold.
    await page.setViewportSize({ width: 390, height: 520 });
    await expect(page.getByTestId('autoscroll-toggle')).toBeVisible();
    await expect(songMenuButton(page)).toBeVisible();
    // ...and back: the button leaves again.
    await page.setViewportSize({ width: 390, height: 5000 });
    await expect(page.getByTestId('autoscroll-toggle')).toHaveCount(0);
  });

  test('a running scroll stops when the window grows until the song fits', async ({ page }) => {
    await openSong(page, longSong);
    await makeScrollable(page);
    const toggle = page.getByTestId('autoscroll-toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.setViewportSize({ width: 390, height: 5000 });
    await expect(toggle).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 520 });
    await expect(page.getByTestId('autoscroll-toggle')).toHaveAttribute('aria-pressed', 'false'); // did not restart
  });

  test('the ⋮ menu of a musician has no Auto-scroll section on a song that fits and never a Transpose; the stepper is in the toolbar', async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: ROLES.musician.storage, viewport: { width: 390, height: 5000 } });
    const page = await ctx.newPage();
    await openSong(page, longSong);
    await page.setViewportSize({ width: 390, height: 5000 });
    await expect(page.getByTestId('autoscroll-toggle')).toHaveCount(0);
    const sheet = await openSongMenu(page);
    await expect(sheet.getByRole('group', { name: 'Transpose' })).toHaveCount(0);
    await expect(sheet.getByRole('group', { name: 'Auto-scroll' })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('transpose-stepper')).toBeVisible();
    await ctx.close();
  });
});
