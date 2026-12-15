import { test, expect, type Page } from '@playwright/test';
import { VERSION_LABELS_FIXTURE_IDS as IDS } from '../../fixtures/ids';
import { seedVersionLabels } from '../../fixtures/versionLabels';

/**
 * Issue #950: a page fetches only itself. Next.js prefetches every visible link by default, two requests per
 * link, which is enough on a song list to get a visitor blocked by the server's crawler protection.
 * Gherkin: testing/bdd/features/navigation/prefetch.feature (@e2e).
 */
test.use({ locale: 'en-US' });

test.beforeAll(seedVersionLabels);

/** Every React Server Component request (`?_rsc=`) the page sends from now on. */
function rscRequests(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.searchParams.has('_rsc')) urls.push(url.pathname + url.search);
  });
  return urls;
}

/** Prefetches start when a link scrolls into view, after the page is idle: give them time to show up. */
async function settle(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
}

test('the song list does not fetch song pages in advance', { tag: '@scenario:navigation-song-list-no-prefetch' }, async ({ page }) => {
  const requests = rscRequests(page);
  await page.goto('/songs');
  await expect(page.getByTestId('song-row').first()).toBeVisible();
  await settle(page);
  expect(requests).toEqual([]);
});

test('a songbook page does not fetch song pages in advance', { tag: '@scenario:navigation-songbook-no-prefetch' }, async ({ page }) => {
  const requests = rscRequests(page);
  await page.goto(`/songbooks/${IDS.bookA}`);
  await expect(page.getByTestId('songbook-song-row').first()).toBeVisible();
  await settle(page);
  expect(requests).toEqual([]);
});
