import { test, expect } from '@playwright/test';
import { openSongMenu, songMenuButton } from '../../fixtures/songMenu';
import { seedVersionedSong, VERSIONED_SONG as IDS, prepareEnglishReader } from '../../fixtures/versionedSong';

/**
 * UX v2 (#375): the one ⋮ menu of the song page and what stays on while it is open.
 * Gherkin: testing/bdd/features/reader/song-menu.feature and auto-scroll-offer.feature (@e2e).
 */

test.beforeAll(seedVersionedSong);
test.beforeEach(({ page }) => prepareEnglishReader(page));

test('10: "Screen stays on" is a switch in the menu: remembered on this device, the wake lock is released when off', { tag: '@scenario:validation-2-screen-stays-switch' }, async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __requests: number; __released: number };
    w.__requests = 0;
    w.__released = 0;
    const sentinel = { release: async () => { w.__released += 1; }, addEventListener: () => {} };
    Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { w.__requests += 1; return sentinel; } } });
  });
  await page.goto(`/songs/${IDS.song}`);
  await expect(page.getByTestId('stay-awake-indicator')).toBeVisible();
  const sheet = await openSongMenu(page);
  const sw = sheet.getByRole('switch', { name: 'Screen stays on' });
  await expect(sw).toHaveAttribute('aria-checked', 'true'); // on by default
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await expect.poll(() => page.evaluate(() => (window as unknown as { __released: number }).__released)).toBeGreaterThan(0);
  await expect(page.getByTestId('stay-awake-indicator')).toHaveCount(0);
  await page.reload();
  await openSongMenu(page);
  await expect(page.getByRole('switch', { name: 'Screen stays on' })).toHaveAttribute('aria-checked', 'false');
});

test('11: there is one overflow menu, with Share, the reading tools and the screen switch', { tag: '@scenario:validation-2-overflow-menu' }, async ({ page }) => {
  await page.goto(`/songs/${IDS.song}`);
  await expect(page.locator('[data-testid^="song-menu-button"]:visible')).toHaveCount(1);
  await expect(page.getByTestId('reader-tools-button')).toHaveCount(0);
  const phone = page.viewportSize()!.width < 1024;
  if (!phone) await expect(page.getByRole('button', { name: 'Share song', exact: true })).toBeVisible(); // the header button (the open menu hides the page)
  const sheet = await openSongMenu(page);
  if (phone) await expect(sheet.getByRole('button', { name: 'Share Song' })).toBeVisible();
  else {
    // From lg Share is a header button, not a menu row.
    await expect(sheet.getByRole('button', { name: 'Share Song' })).toHaveCount(0);
  }
  await expect(sheet.getByRole('group', { name: 'Auto-scroll' })).toBeVisible(); // the 60-line song does not fit
  await expect(sheet.getByRole('switch', { name: 'Screen stays on' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(songMenuButton(page)).toBeFocused();
});

test('2 (review): opening the menu does not stop auto-scroll, and the speed changes while it runs', { tag: '@scenario:validation-2-opening-menu-does-not-stop' }, async ({ page }) => {
  await page.goto(`/songs/${IDS.song}`);
  await page.setViewportSize({ width: 390, height: 520 });
  await page.evaluate(() => { document.body.style.minHeight = '6000px'; });
  const toggle = page.getByTestId('autoscroll-toggle');
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  const sheet = await openSongMenu(page);
  await expect(toggle).toHaveAttribute('aria-pressed', 'true'); // still running with the menu open
  const speed = sheet.getByTestId('scroll-speed');
  await expect(speed).toHaveText('Speed 3 of 5');
  await sheet.getByRole('button', { name: 'Faster' }).click();
  await expect(speed).toHaveText('Speed 4 of 5');
  const y0 = await page.evaluate(() => window.scrollY);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(y0 + 20); // and it keeps moving
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
});
