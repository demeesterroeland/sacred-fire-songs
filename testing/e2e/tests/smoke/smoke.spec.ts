import { test, expect } from '@playwright/test';
import { ROLES } from '../../fixtures/roles';
import { withDb } from '../../fixtures/database';
import { listedSongIds, songIds } from '../../fixtures/songList';

/**
 * P0 smoke paths: the critical journeys that every pull request runs (TESTING.md).
 * Tagged @smoke so CI can gate PRs on this subset and run the full suite later.
 *
 * These are intentionally shallow happy-path checks — the foundation that must
 * always stay green. Deeper variants/edge cases are tracked as follow-up specs.
 */

// #838: against the database, so in the full suite only. guest-song-list.spec.ts is the smoke test (#898).
test.describe('Guest song list', () => {
  test('LIB-01: guest can load the song library, with public songs only', { tag: '@scenario:song-guest-sees-public-songs-only' }, async ({ page }) => {
    await page.goto('/songs');
    // The songs page renders a search field and at least one song link.
    await expect(page).toHaveURL(/\/songs/);
    await expect(page.locator('a[href^="/songs/"]:not([href="/songs/add"])').first()).toBeVisible();

    // #838: the list is exactly the public songs, so no private one. Other specs add and remove songs meanwhile.
    expect((await songIds('private')).size, 'the seed has private songs').toBeGreaterThan(0);
    await expect(async () => {
      await page.reload();
      await expect(page.getByTestId('song-row').first()).toBeVisible();
      const expected = [...(await songIds('public'))].sort();
      await expect.poll(async () => (await listedSongIds(page)).sort(), { timeout: 5_000 }).toEqual(expected);
    }).toPass({ timeout: 25_000 });
  });
});

test.describe('Guest smoke @smoke', () => {
  // No storageState → unauthenticated guest.

  test('VIEW-01: guest can open a song detail page', async ({ page }) => {
    await page.goto('/songs');
    const firstLink = page.locator('a[href^="/songs/"]:not([href="/songs/add"])').first();
    await expect(firstLink).toBeVisible();
    const href = await firstLink.getAttribute('href');
    if (!href) throw new Error('No song link found');
    await page.goto(href);
    await expect(page).toHaveURL(/\/songs\/[^/]+$/, { timeout: 10000 });
  });

  test('ACC-01: settings shows unauthenticated user the GuestGate with a way back', { tag: '@scenario:song-guest-sees-public-songs-only' }, async ({ page }) => {
    await page.goto('/account/settings');
    const gate = page.getByTestId('guest-gate');
    await expect(gate).toHaveAttribute('data-feature', 'settings');
    await expect(gate.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/auth/login?next=%2Faccount%2Fsettings');
    // In place: no redirect to the sign-in page.
    expect(new URL(page.url()).pathname).toBe('/account/settings');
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

  test('PLAYLIST-01: authenticated user can create a playlist', { tag: '@scenario:song-member-creates-playlist' }, async ({ page }) => {
    await page.goto('/library/playlists/add');

    const playlistName = `Smoke Test Playlist ${Date.now()}`;
    try {
      await page.getByPlaceholder('Playlist name…').fill(playlistName);
      await page.getByRole('button', { name: 'Create Playlist' }).click();

      await expect(page).toHaveURL(/\/library\/playlists\/[a-f0-9-]+$/);
      await expect(page.getByRole('heading', { name: playlistName })).toBeVisible({ timeout: 10000 });

      // #838: it appears in the member's playlists (a new playlist is private).
      const detail = new URL(page.url()).pathname;
      await page.goto('/library/playlists');
      const card = page.getByTestId('your-private-playlists').locator(`a[href="${detail}"]`);
      await expect(card).toContainText(playlistName);
      await page.goto(detail);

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
    } finally {
      // After a failure the playlist may still be there. A run against an environment without database access
      // leaves it to the clean-up above.
      await withDb((db) => db.query('DELETE FROM public.playlists WHERE title = $1', [playlistName])).catch(() => undefined);
    }
  });
});
