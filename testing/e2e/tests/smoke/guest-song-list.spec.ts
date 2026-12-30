import { test, expect } from '@playwright/test';

/**
 * #898: the guest song list also runs against a deployed site, where the runner reaches only the website. Browser only:
 * no database code here (testing/contracts/vitest/ci/e2eSmokeWithoutDatabase.test.ts). smoke.spec.ts compares the
 * list with the database.
 */
test('LIB-01: guest sees the song library, without private songs @smoke', async ({ page }) => {
  // No storageState → unauthenticated guest.
  await page.goto('/songs');
  await expect(page).toHaveURL(/\/songs/);

  const rows = page.getByTestId('song-list').getByTestId('song-row');
  await expect(rows.first()).toBeVisible();
  await expect(rows.first().locator('> a')).toHaveAttribute('href', /^\/songs\/[^/]+$/);
  // A private song carries a lock in its row (components/home/SongCard.tsx).
  await expect(rows.getByTestId('song-row-private')).toHaveCount(0);
});
