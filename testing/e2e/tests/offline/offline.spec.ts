import { test, expect, type Page } from '@playwright/test';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import en from '../../../../messages/en';
import { ROLES } from '../../fixtures/roles';

/**
 * Issue #353 – @e2e scenarios of testing/bdd/features/offline/offline.feature. Service worker
 * decisions and the offline page's language choice are covered at @unit level
 * (testing/unit/tests/lib/i18n/offlineFallback.test.ts); these journeys only prove the
 * pieces work together in a real browser.
 */

const songLink = (page: Page) => page.locator('a[href^="/songs/"]:not([href="/songs/add"])').first();

const UNAVAILABLE_TITLE = "This page can't be loaded right now";

const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

/** What identifies the account: none of it may appear on the offline page. */
async function accountData(email: string): Promise<string[]> {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    const { rows } = await client.query<{ id: string; full_name: string }>('SELECT id, full_name FROM public.profiles WHERE email = $1', [email]);
    expect(rows, `seeded profile ${email}`).toHaveLength(1);
    expect(rows[0].full_name, 'the seeded member has a name').toMatch(/\S/);
    return [email, rows[0].id, rows[0].full_name];
  } finally {
    await client.end();
  }
}

/** The offline fallback needs an active service worker that has stored the page. */
async function waitForServiceWorker(page: Page) {
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.ready;
    return !!registration.active && !!navigator.serviceWorker.controller && !!(await caches.match('/offline.html'));
  });
}

test.describe('Offline navigation @offline', () => {
  test.use({ locale: 'en-US' });

  test('opening a song while offline shows the offline page until the connection is back', { tag: '@scenario:offline-opening-song-while-offline' }, async ({ page, context }) => {
    await page.goto('/songs');
    await waitForServiceWorker(page);
    const href = await songLink(page).getAttribute('href');
    expect(href).toMatch(/^\/songs\//);

    await context.setOffline(true);
    // Client-side navigation, the path that fell back to the browser's error page.
    // Click a corner: the card's overlay link is covered by pills in the middle.
    await page.locator(`a[href="${href}"]`).first().click({ position: { x: 4, y: 4 } });

    await expect(page.getByRole('heading', { name: en['offline.title'] })).toBeVisible();
    await expect(page).toHaveURL(href!);
    const retry = page.getByRole('button', { name: en['offline.retry'] });
    await expect(retry).toBeVisible();

    // Retry while still offline reloads into the offline page again (served by the service worker).
    await retry.click();
    await expect(page.getByRole('heading', { name: en['offline.title'] })).toBeVisible();

    // Back online: the page reloads itself on the `online` event and the song loads.
    await context.setOffline(false);
    await expect(page.getByRole('heading', { name: en['offline.title'] })).toHaveCount(0);
    await expect(page.locator('h1').first()).not.toBeEmpty();
  });

  // #950: the server's protection refused every request and the app went blank.
  test('a song the server refuses shows a message with Retry, not a blank screen', { tag: '@scenario:offline-refused-song-shows-message' }, async ({ page, context }) => {
    await page.goto('/songs');
    await waitForServiceWorker(page);
    const href = await songLink(page).getAttribute('href');
    expect(href).toMatch(/^\/songs\//);

    // Refused like a blocked visitor: an empty 403 for the data request and for the page itself.
    const isSong = (url: URL) => url.pathname === href;
    await context.route(isSong, (route) => route.fulfill({ status: 403, body: '' }));
    await page.locator(`a[href="${href}"]`).first().click({ position: { x: 4, y: 4 } });

    await expect(page.getByRole('heading', { name: UNAVAILABLE_TITLE })).toBeVisible();
    await expect(page).toHaveURL(href!);

    await context.unroute(isSong);
    await page.getByRole('button', { name: en['offline.retry'] }).click();
    await expect(page.getByRole('heading', { name: UNAVAILABLE_TITLE })).toHaveCount(0);
    await expect(page.locator('h1').first()).not.toBeEmpty();
    await expect(page).toHaveURL(href!);
  });

  test.describe('signed in', () => {
    test.use({ storageState: ROLES.member.storage });

    test('the session survives the offline page: still signed in after reconnecting', { tag: '@scenario:offline-signed-session-survives-offline-page' }, async ({ page, context }) => {
      const account = await accountData(ROLES.member.email);
      await page.goto('/songs');
      const accountMenu = page.getByRole('button', { name: en['userMenu.trigger'] });
      await expect(accountMenu).toBeVisible();
      await waitForServiceWorker(page);
      const href = await songLink(page).getAttribute('href');
      expect(href).toMatch(/^\/songs\//);

      await context.setOffline(true);
      await page.locator(`a[href="${href}"]`).first().click({ position: { x: 4, y: 4 } });
      await expect(page.getByRole('heading', { name: en['offline.title'] })).toBeVisible();
      // The offline page is static: no account data, no sign-in UI.
      await expect(accountMenu).toHaveCount(0);
      await expect(page.getByRole('link')).toHaveCount(0);
      const html = (await page.content()).toLowerCase();
      for (const value of account) expect(html).not.toContain(value.toLowerCase());

      await context.setOffline(false);
      // The song loads: its own address, no offline message any more.
      await expect(page.getByRole('heading', { name: en['offline.title'] })).toHaveCount(0);
      await expect(page).toHaveURL(href!);
      await expect(page.getByTestId('lyric-line').or(page.getByTestId('song-meta-lines')).first()).toBeVisible();
      await expect(accountMenu).toBeVisible();
      await expect(page.getByRole('link', { name: en['auth.login.submit'] })).toHaveCount(0);
    });
  });

  test('a song id that does not exist shows "not found", not a load error', { tag: '@scenario:offline-song-really-does-not-exist' }, async ({ page }) => {
    await page.goto('/songs/00000000-0000-4000-a000-000000000000');
    await expect(page.getByRole('heading', { name: en['feedback.notFound.title'] })).toBeVisible();
    await expect(page.getByText(en['song.error.loadFailed'])).toHaveCount(0);
  });
});
