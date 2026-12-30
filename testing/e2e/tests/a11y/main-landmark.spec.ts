import { test, expect } from '@playwright/test';
import { seedVersionedSong, VERSIONED_SONG as IDS, prepareEnglishReader } from '../../fixtures/versionedSong';

/**
 * UX v2 (#375): one main landmark per page.
 * Gherkin: testing/bdd/features/a11y/main-landmark.feature (@e2e).
 */

test.beforeAll(seedVersionedSong);
test.beforeEach(({ page }) => prepareEnglishReader(page));

for (const path of ['/', '/songs', '/auth/login', '/terms', '/privacy', `/songs/${IDS.song}`]) {
  test(`15: ${path} has exactly one main landmark`, { tag: '@scenario:validation-2-main-landmark-per-page' }, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('main')).toHaveCount(1);
  });
}
