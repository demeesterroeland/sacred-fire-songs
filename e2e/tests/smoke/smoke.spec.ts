import { test, expect } from '@playwright/test';
import { ROLES } from '../../fixtures/roles';

/**
 * P0 smoke paths from the E2E matrix (docs/testing/e2e-test-overview.md).
 * Tagged @smoke so CI can gate PRs on this subset and run the full suite later.
 *
 * These are intentionally shallow happy-path checks — the foundation that must
 * always stay green. Deeper variants/edge cases are tracked as follow-up specs.
 */

test.describe('Guest smoke @smoke', () => {
  // No storageState → unauthenticated guest.

  test('LIB-01: guest can load the song library', async ({ page }) => {
    await page.goto('/songs');
    // The songs page renders a search field and at least one song link.
    await expect(page).toHaveURL(/\/songs/);
    await expect(page.locator('a[href^="/songs/"]:not([href="/songs/add"])').first()).toBeVisible();
  });

  test('VIEW-01: guest can open a song detail page', async ({ page }) => {
    await page.goto('/songs');
    const firstLink = page.locator('a[href^="/songs/"]:not([href="/songs/add"])').first();
    await expect(firstLink).toBeVisible();
    const href = await firstLink.getAttribute('href');
    if (!href) throw new Error('No song link found');
    await page.goto(href);
    await expect(page).toHaveURL(/\/songs\/[^/]+$/, { timeout: 10000 });
  });

  test('ACC-01: settings shows unauthenticated user the GuestGate with a way back', async ({ page }) => {
    await page.goto('/account/settings');
    const gate = page.getByTestId('guest-gate');
    await expect(gate).toHaveAttribute('data-feature', 'settings');
    await expect(gate.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/auth/login?next=%2Faccount%2Fsettings');
  });
});

test.describe('Member smoke @smoke', () => {
  test.use({ storageState: ROLES.member.storage });

  test('AUTH-04: authenticated member reaches account settings', async ({ page }) => {
    await page.goto('/account/settings');
    // Should NOT bounce to login when authenticated.
    await expect(page).toHaveURL(/\/account\/settings/);
  });

  test('LIB-07: authenticated member sees the library', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL((url) => url.pathname === '/');
  });

  test('PLAYLIST-01: authenticated user can create a playlist', async ({ page }) => {
    await page.goto('/library/playlists/add');
    
    const playlistName = `Smoke Test Playlist ${Date.now()}`;
    await page.getByPlaceholder('Playlist name…').fill(playlistName);
    await page.getByRole('button', { name: 'Create Playlist' }).click();
    
    await expect(page).toHaveURL(/\/library\/playlists\/[a-f0-9-]+$/);
    await expect(page.getByRole('heading', { name: playlistName })).toBeVisible({ timeout: 10000 });

    // Clean up created playlist so remote test suites don't accumulate test data
    const optionsButton = page.getByRole('button', { name: /^playlist options$|^afspeellijstopties$/i });
    await expect(optionsButton).toBeVisible();
    await optionsButton.click();

    const deleteMenuItem = page.getByRole('menuitem', { name: /delete|verwijderen/i });
    await expect(deleteMenuItem).toBeVisible();
    await deleteMenuItem.click();

    const confirmButton = page.getByRole('button', { name: /(yes,\s*delete|verwijderen)/i });
    await expect(confirmButton).toBeVisible();
    await confirmButton.click();

    await expect(page).toHaveURL(/\/library\/playlists$/);
    await expect(page.getByRole('heading', { name: playlistName })).not.toBeVisible();
  });
});
