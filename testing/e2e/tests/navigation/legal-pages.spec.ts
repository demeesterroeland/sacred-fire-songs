import { test, expect } from '@playwright/test';
import { prepareEnglishReader } from '../../fixtures/versionedSong';

/**
 * UX v2 (#375): Terms and Privacy are real pages.
 * Gherkin: testing/bdd/features/navigation/legal-pages.feature (@e2e).
 */

test.beforeEach(({ page }) => prepareEnglishReader(page));

for (const [path, heading] of [['/terms', 'Terms Of Service'], ['/privacy', 'Privacy Policy']] as const) {
  test(`12: ${path} is a real page with a Draft note and the operator section`, { tag: '@scenario:validation-2-terms-privacy-real-pages-draft' }, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole('note')).toContainText('Draft');
    await expect(page.getByRole('heading', { level: 2, name: 'Who runs this server' })).toBeVisible();
  });
}

test('12: the sign-up form links to the Terms and Privacy pages', { tag: '@scenario:validation-2-terms-privacy-real-pages-draft' }, async ({ page }) => {
  await page.goto('/auth/sign-up');
  await page.getByRole('link', { name: 'Terms Of Service' }).click();
  await expect(page).toHaveURL(/\/terms$/);
  await page.goto('/auth/sign-up');
  await page.getByRole('link', { name: 'Privacy Policy' }).click();
  await expect(page).toHaveURL(/\/privacy$/);
});
