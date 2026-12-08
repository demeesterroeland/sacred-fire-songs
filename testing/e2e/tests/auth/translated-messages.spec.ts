import { test, expect } from '@playwright/test';
import { prepareEnglishReader } from '../../fixtures/versionedSong';

/**
 * UX v2 (#375): the sign-in pages show their own translated messages, never text from the address.
 * Gherkin: testing/bdd/features/i18n/translated-messages.feature (@e2e).
 */

const ARBITRARY = 'Zebra crossing text 12345';

test.beforeEach(({ page }) => prepareEnglishReader(page));

test.describe('auth pages show translated messages by code', () => {
  test('the error page never prints text from the address', async ({ page }) => {
    await page.goto(`/auth/error?error=${encodeURIComponent(ARBITRARY)}&message=${encodeURIComponent(ARBITRARY)}&reason=${encodeURIComponent(ARBITRARY)}`);
    await expect(page.getByText('We encountered an error during authentication')).toBeVisible();
    await expect(page.getByText(ARBITRARY)).toHaveCount(0);
    await page.goto('/auth/error?reason=otp_expired');
    await expect(page.getByText('This link has expired. Request a new one.')).toBeVisible();
  });

  test('sign-in shows the sentence of a known code, the default text for anything else', { tag: '@scenario:validation-2-auth-pages-show-translated-messages' }, async ({ page }) => {
    await page.goto(`/auth/login?message=${encodeURIComponent(ARBITRARY)}`);
    await expect(page.getByText(ARBITRARY)).toHaveCount(0);
    await expect(page.getByText('We encountered an error during authentication')).toBeVisible();
    await page.goto('/auth/login?message=login_required');
    await expect(page.getByText('Please sign in to open that page.')).toBeVisible();
  });

  test('a guest sent to sign-in from a protected page reads the translated sentence', async ({ page }) => {
    await page.goto('/admin/users');
    await expect(page).toHaveURL(/\/auth\/login\?.*message=login_required/);
    await expect(page.getByText('Please sign in to open that page.')).toBeVisible();
  });

  test('the confirm route sends a bad link to the error page with a code only', async ({ page }) => {
    await page.goto(`/auth/confirm?secret_param=${encodeURIComponent(ARBITRARY)}`);
    await expect(page).toHaveURL(/\/auth\/error\?reason=missing_params$/);
    await expect(page.getByText('This link is not valid. Request a new one.')).toBeVisible();
  });
});
