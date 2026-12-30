import { test, expect, type Page } from '@playwright/test';
import { prepareEnglishReader } from '../../fixtures/versionedSong';

/**
 * UX v2 (#375): every Sign In button looks the same.
 * Gherkin: testing/bdd/features/auth/sign-in-button.feature (@e2e).
 */

const rgb = (page: Page, cssValue: string) =>
  page.evaluate((v) => {
    const probe = document.createElement('div');
    probe.style.background = v;
    document.body.appendChild(probe);
    const c = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return c;
  }, cssValue);

test.beforeEach(({ page }) => prepareEnglishReader(page));

test('1: the Sign In button is the accent primary button, the same as the login form\'s', { tag: '@scenario:validation-2-every-sign-button-accent-primary' }, async ({ page }) => {
  await page.goto('/songs');
  const signIn = page.getByRole('link', { name: 'Sign In', exact: true }).first();
  await expect(signIn).toBeVisible();
  const accent = await rgb(page, 'var(--accent)');
  await expect(signIn).toHaveCSS('background-color', accent);
  await expect(signIn).toHaveCSS('border-radius', '6px');
  await page.goto('/auth/login');
  await page.getByRole('button', { name: 'Sign in with password' }).click();
  const submit = page.getByRole('button', { name: 'Sign In', exact: true });
  await expect(submit).toHaveCSS('background-color', accent);
  await expect(submit).toHaveCSS('border-radius', '6px');
});
