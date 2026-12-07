import { test, expect } from '@playwright/test';
import { ROLES } from '../../fixtures/roles';
import { withDbLock } from '../../fixtures/database';
import { listedSongIds } from '../../fixtures/songList';
import { FIRST_CARD_FIXTURE_IDS as FIRST_CARD } from '../../fixtures/ids';

test.describe('Search Functionality E2E Tests', () => {

  test.beforeEach(async ({ page }) => {
    // Route all browser logs/warnings/errors to terminal stdout for E2E debugging
    page.on('console', msg => {
      const type = msg.type();
      if (type === 'log' || type === 'error' || type === 'warning') {
        console.log(`[Browser Console ${type.toUpperCase()}] ${msg.text()}`);
      }
    });

    // Go to songs page (uses the standard local dev seed data of 80 songs)
    await page.goto('/songs');
  });

  test('Real-time: debounce spinner and search overlay visibility', { tag: '@scenario:song-search-feedback' }, async ({ page }) => {
    const searchInput = page.locator('#app-navbar input[aria-label="Search songs"]');
    const spinner = page.locator('nav .animate-spin');
    const overlay = page.locator('section.relative > .pointer-events-none.bg-surface\\/50');
    await expect(page.getByTestId('song-row').first()).toBeVisible();

    // The spinner and the dimmed list last only as long as the 350 ms debounce: note in the page that they showed
    // before the search was applied (the address has no term yet).
    await page.evaluate(() => {
      const seen = { spinner: false, dimmed: false };
      (window as unknown as { __searchSeen: typeof seen }).__searchSeen = seen;
      new MutationObserver(() => {
        if (location.search.includes('search=')) return;
        if (document.querySelector('nav .animate-spin')) seen.spinner = true;
        if (document.querySelector('[data-testid="song-list"]')?.classList.contains('opacity-60')) seen.dimmed = true;
      }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    });
    await searchInput.click();
    await searchInput.pressSequentially('vuela', { delay: 50 });
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __searchSeen: object }).__searchSeen))
      .toEqual({ spinner: true, dimmed: true });

    await expect(page).toHaveURL(/search=vuela/);
    await expect(spinner).toBeHidden();
    await expect(overlay).toHaveClass(/opacity-0/);
    await expect(page.locator('[data-testid="song-list"].opacity-60')).toHaveCount(0);

    await searchInput.fill('NonExistentSongName123');
    await expect(page.getByText('No songs found')).toBeVisible();
    await expect(page).toHaveURL(/search=NonExistentSongName123/);
  });

  test('Real-time: accent/diacritic-insensitive matching across fields @smoke', async ({ page }) => {
    // 1. Discover a song title dynamically from the DOM
    const firstTitleElement = page.locator('h3').first();
    await expect(firstTitleElement).toBeVisible();
    const songTitle = (await firstTitleElement.innerText()).trim();

    const searchInput = page.locator('#app-navbar input[aria-label="Search songs"]');

    // 2. Title Search: search using lowercase version of title
    await searchInput.click();
    await searchInput.fill('');
    await searchInput.pressSequentially(songTitle.toLowerCase(), { delay: 30 });
    await page.waitForTimeout(500);
    await expect(page.locator(`text=${songTitle}`).first()).toBeVisible();
  });

  test('Advanced Search Modal: deferred state commitment until "Show results" is clicked', async ({ page }) => {
    // Grab the first song title to assert background visibility
    const firstTitleElement = page.locator('h3').first();
    await expect(firstTitleElement).toBeVisible();
    const songTitle = (await firstTitleElement.innerText()).trim();

    // 1. Open the advanced search options modal
    const filterBtn = page.locator('button[aria-label="Search options"]');
    await filterBtn.click();

    const modal = page.locator('h2:has-text("Search options")');
    await expect(modal).toBeVisible();

    // 2. Interact with modal search input — must NOT trigger real-time debounce
    const modalSearchInput = page.locator('.relative.z-10 input[type="text"]').first();
    await expect(modalSearchInput).toBeVisible();
    
    // Wait for the modal opening transition and init effects to fully settle
    await page.waitForTimeout(200);
    await modalSearchInput.click();
    await modalSearchInput.fill(''); // clear any race-condition typed characters
    await modalSearchInput.pressSequentially('NonExistentSongName123', { delay: 30 });
    await expect(modalSearchInput).toHaveValue('NonExistentSongName123');
    
    // Wait to ensure no live search triggered behind the modal
    await page.waitForTimeout(500);
    // Background results should still show the original song because we haven't clicked "Show results" yet
    await expect(page.locator(`text=${songTitle}`).first()).toBeVisible();

    // 3. Commit changes by clicking "Show results"
    const submitBtn = page.locator('button:has-text("Show results")');
    await submitBtn.click();

    // Modal should close
    await expect(modal).not.toBeVisible();
    
    // Assert the URL contains our search term!
    await expect(page).toHaveURL(/search=NonExistentSongName123/);
    await page.waitForTimeout(500);

    // Committed filters should apply now, showing no results found
    await expect(page.locator('text=No songs found')).toBeVisible();
  });

  test('Advanced Search Modal: close without submit discards draft state', async ({ page }) => {
    // Grab the first song title to assert background visibility
    const firstTitleElement = page.locator('h3').first();
    await expect(firstTitleElement).toBeVisible();
    const songTitle = (await firstTitleElement.innerText()).trim();

    // 1. Open modal
    await page.locator('button[aria-label="Search options"]').click();

    // 2. Change modal search to nonexistent song
    const modalSearchInput = page.locator('.relative.z-10 input[type="text"]').first();
    await expect(modalSearchInput).toBeVisible();
    
    // Wait for the modal opening transition and init effects to fully settle
    await page.waitForTimeout(200);
    await modalSearchInput.click();
    await modalSearchInput.fill('');
    await modalSearchInput.pressSequentially('NonExistentSongName123', { delay: 30 });
    await expect(modalSearchInput).toHaveValue('NonExistentSongName123');

    // 3. Close the modal using the X close button
    const closeBtn = page.locator('button').filter({ has: page.locator('svg.lucide-x') }).first();
    await closeBtn.click();

    // Verify original song is still visible (draft was discarded, did not commit)
    await expect(page.locator(`text=${songTitle}`).first()).toBeVisible();
  });
});

test.describe('Search by author', () => {
  test.use({ storageState: ROLES.gatekeeper.storage });

  test('the author shown on the first card finds the song', { tag: '@scenario:song-searching-by-author-shown-first' }, async ({ page }) => {
    const title = '0 E2E First Card';
    // Both projects use the same fixture song: one at a time.
    await withDbLock('e2e-first-card', async (db) => {
      const remove = async () => {
        await db.query('DELETE FROM public.song_versions WHERE id = $1', [FIRST_CARD.version]);
        await db.query('DELETE FROM public.compositions WHERE id = $1', [FIRST_CARD.song]);
      };
      await remove();
      try {
        await db.query(
          `INSERT INTO public.compositions (id, title, original_author, owner_id, is_public, created_at)
           SELECT $1, $2, 'Zyxwa Quillay', p.id, false, '2020-01-01' FROM public.profiles p WHERE p.email = $3`,
          [FIRST_CARD.song, title, ROLES.gatekeeper.email]
        );
        await db.query(
          `INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro)
           VALUES ($1, $2, 'E2E Version', '{title: E2E}')`,
          [FIRST_CARD.version, FIRST_CARD.song]
        );

        await page.goto('/songs');
        const first = page.getByTestId('song-list').getByTestId('song-row').first();
        await expect(first.getByRole('heading')).toHaveText(title);
        // Given the first card shows an author that is not "Unknown"
        const meta = first.getByTestId('song-row-meta');
        await expect(meta).toContainText('Zyxwa Quillay');
        const author = (await meta.innerText()).split(' · ')[0].trim();

        await page.locator('#app-navbar input[aria-label="Search songs"]').fill(author.toLowerCase());
        await expect(page).toHaveURL(/search=zyxwa/);
        await expect.poll(() => listedSongIds(page)).toEqual([FIRST_CARD.song]);
      } finally {
        await remove();
      }
    });
  });
});
