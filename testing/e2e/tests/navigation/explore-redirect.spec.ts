import { test, expect } from '@playwright/test';

/**
 * #574: old /explore links land on /songs with a permanent redirect, query string kept.
 * Gherkin: testing/bdd/features/navigation/explore-redirect.feature (@e2e).
 */
test('/explore redirects permanently to /songs', { tag: '@scenario:issue-574-old-link' }, async ({ request }) => {
  const res = await request.get('/explore', { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  expect(res.headers()['location']).toBe('/songs');
});

test('/explore keeps its query string', { tag: '@scenario:issue-574-old-link-query' }, async ({ page, request }) => {
  const res = await request.get('/explore?category=ceremony', { maxRedirects: 0 });
  expect(res.status()).toBe(308);
  expect(res.headers()['location']).toBe('/songs?category=ceremony');

  await page.goto('/explore?category=ceremony');
  await expect(page).toHaveURL(/\/songs\?category=ceremony$/);
});
