import { test, expect } from '@playwright/test';
import { prepareEnglishReader } from '../../fixtures/versionedSong';

/**
 * UX v2 (#375): amounts are written between parentheses.
 * Gherkin: testing/bdd/features/design/amounts.feature.
 */

test.beforeEach(({ page }) => prepareEnglishReader(page));

test('4: category counts are written between parentheses', async ({ page }) => {
  await page.goto('/');
  const counts = page.getByTestId('tag-count');
  await expect(counts.first()).toBeVisible();
  for (const text of await counts.allTextContents()) expect(text).toMatch(/^\(\d+\)$/);
});
