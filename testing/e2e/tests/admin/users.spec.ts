import { test, expect, type Page } from '@playwright/test';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import { ROLES } from '../../fixtures/roles';
import { ADMIN_USERS_FIXTURE_IDS } from '../../fixtures/ids';

/**
 * Story 3.6.1 – Admin users overview, details and contributions (#258).
 * Gherkin: testing/bdd/features/admin/admin-users.feature (@e2e scenarios).
 */

const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

// Fixed ids so both projects (desktop + mobile) upsert the same fixture rows.
// testing/e2e/global-teardown.ts deletes them after the run (Story 6.1.33, #417).
const SONG_ID = ADMIN_USERS_FIXTURE_IDS.song;
const VERSION_ID = ADMIN_USERS_FIXTURE_IDS.version;
const PLAYLIST_ID = ADMIN_USERS_FIXTURE_IDS.playlist;
const SONG_TITLE = 'E2E Admin Overview Song';
const VERSION_NAME = 'E2E Arrangement';
const PLAYLIST_TITLE = 'E2E Admin Playlist';

test.beforeAll(async () => {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    const {
      rows: [gatekeeper],
    } = await client.query<{ id: string }>('SELECT id FROM public.profiles WHERE email = $1', [
      ROLES.gatekeeper.email,
    ]);
    if (!gatekeeper) throw new Error('Seeded gatekeeper profile missing.');

    await client.query(
      `INSERT INTO public.compositions (id, title, original_author, owner_id, is_public)
       VALUES ($1, $2, 'E2E Author', $3, true)
       ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, owner_id = EXCLUDED.owner_id`,
      [SONG_ID, SONG_TITLE, gatekeeper.id]
    );
    await client.query(
      `INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
       VALUES ($1, $2, $3, '{title: E2E}', $4)
       ON CONFLICT (id) DO UPDATE SET version_name = EXCLUDED.version_name, contributor_id = EXCLUDED.contributor_id`,
      [VERSION_ID, SONG_ID, VERSION_NAME, gatekeeper.id]
    );
    await client.query(
      `INSERT INTO public.playlists (id, owner_id, title, is_public)
       VALUES ($1, $2, $3, true)
       ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, owner_id = EXCLUDED.owner_id, is_public = true`,
      [PLAYLIST_ID, gatekeeper.id, PLAYLIST_TITLE]
    );
  } finally {
    await client.end();
  }
});

function usersList(page: Page) {
  return page.getByRole('list', { name: 'Registered users' });
}

/** Opens a listbox picker (components/common/ui/WickSelect.tsx) and chooses an option. */
async function pick(page: Page, picker: string, option: string | RegExp) {
  await page.getByRole('button', { name: new RegExp(picker) }).click();
  await page.getByRole('listbox', { name: picker }).getByRole('option', { name: option }).click();
  await expect(page.getByRole('listbox', { name: picker })).toHaveCount(0);
}

function userRow(page: Page, email: string) {
  return usersList(page).getByRole('listitem').filter({ hasText: email });
}

test.describe('Admin users – access (AC 3)', () => {
  for (const role of ['member', 'gatekeeper', 'musician'] as const) {
    test.describe(`as ${role}`, () => {
      test.use({ storageState: ROLES[role].storage });

      test(`a ${role} is shown an unauthorized notice`, { tag: '@scenario:admin-users-role-shown-unauthorized-notice' }, async ({ page }) => {
        await page.goto('/admin/users');
        await expect(page.getByRole('heading', { name: 'Access Denied' })).toBeVisible();
        await expect(usersList(page)).toHaveCount(0);
        await expect(page.getByText(ROLES.admin.email)).toHaveCount(0);
      });
    });
  }

  test('a guest is sent to the login page', { tag: '@scenario:admin-users-guest-sent-login-page' }, async ({ page }) => {
    // proxy.ts redirects unauthenticated requests for non-public routes before the admin layout runs.
    await page.goto('/admin/users');
    await page.waitForURL((url) => url.pathname === '/auth/login');
    await expect(usersList(page)).toHaveCount(0);
  });

  test.describe('account menu', () => {
    test.skip(({ isMobile }) => isMobile, 'Header account menu is desktop-only');

    test.describe('as admin', () => {
      test.use({ storageState: ROLES.admin.storage });
      test('shows the Admin Portal link', { tag: '@scenario:admin-users-only-admin-sees-admin-portal' }, async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: 'Account menu' }).click();
        await expect(page.getByRole('link', { name: 'Admin Portal' })).toHaveAttribute('href', '/admin/users');
      });
    });

    test.describe('as member', () => {
      test.use({ storageState: ROLES.member.storage });
      test('hides the Admin Portal link', { tag: '@scenario:admin-users-only-admin-sees-admin-portal' }, async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: 'Account menu' }).click();
        await expect(page.getByRole('link', { name: 'Account Settings' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Admin Portal' })).toHaveCount(0);
      });
    });
  });
});

test.describe('Admin users – overview (AC 1)', () => {
  test.use({ storageState: ROLES.admin.storage });

  test('lists every seeded account with summary details', { tag: '@scenario:admin-users-admin-sees-every-seeded-account' }, async ({ page }) => {
    await page.goto('/admin/users');
    const list = usersList(page);
    await expect(list).toBeVisible();

    for (const [role, label] of [
      ['admin', 'Admin'],
      ['musician', 'Expert'],
      ['member', 'Member'],
      ['gatekeeper', 'Gatekeeper'],
    ] as const) {
      const row = userRow(page, ROLES[role].email);
      await expect(row).toHaveCount(1);
      await expect(row.getByText(label, { exact: true })).toBeVisible();
      await expect(row.getByText(/^Joined /)).toBeVisible();
      await expect(row.getByText(/^(Active|Inactive|Never active)$/)).toBeVisible();
    }
  });

  test('search, empty state and role filter', { tag: '@scenario:admin-users-searching-filtering-browser' }, async ({ page }) => {
    await page.goto('/admin/users');
    const search = page.getByRole('textbox', { name: 'Search users' });

    await search.fill('gatekeeper@');
    await expect(usersList(page).getByRole('listitem')).toHaveCount(1);
    await expect(userRow(page, ROLES.gatekeeper.email)).toBeVisible();

    await search.fill('no-such-user-xyz');
    await expect(page.getByText('No users found')).toBeVisible();
    await expect(usersList(page)).toHaveCount(0);

    await search.fill('');
    await pick(page, 'Filter by role', 'Musician / Expert');
    await expect(usersList(page).getByRole('listitem')).toHaveCount(1);
    await expect(userRow(page, ROLES.musician.email)).toBeVisible();
  });

  test('the chosen sort is remembered (#278)', { tag: '@scenario:admin-users-chosen-sort-remembered-278' }, async ({ page }) => {
    await page.goto('/admin/users');
    await pick(page, 'Sort users', /Most Songs/);

    const songCounts = async () =>
      (await usersList(page).locator('[title$=" songs created"]').allTextContents()).map((t) => parseInt(t, 10));
    const counts = await songCounts();
    expect(counts).toEqual([...counts].sort((a, b) => b - a));

    await page.reload();
    await expect(page.getByRole('button', { name: /Sort users/ })).toContainText('Most Songs');
    expect(await songCounts()).toEqual(counts);
  });

  test('clicking anywhere on a row opens the details (#279)', { tag: '@scenario:admin-users-clicking-anywhere-row-opens-users' }, async ({ page }) => {
    await page.goto('/admin/users');
    // Click near the row's left edge, away from the "Details" button.
    await userRow(page, ROLES.gatekeeper.email).click({ position: { x: 8, y: 8 } });
    await page.waitForURL(/\/admin\/users\/[0-9a-f-]{36}$/);
    await expect(page.getByText(ROLES.gatekeeper.email)).toBeVisible();
  });
});

test.describe('Admin users – details and contributions (AC 2)', () => {
  test.use({ storageState: ROLES.admin.storage });

  test('opens a user and browses their contributions', { tag: '@scenario:admin-users-admin-opens-user-browses-their' }, async ({ page }) => {
    await page.goto('/admin/users');
    await userRow(page, ROLES.gatekeeper.email).getByRole('link', { name: /View details/ }).click();
    await page.waitForURL(/\/admin\/users\/[0-9a-f-]{36}$/);

    await expect(page.getByText(ROLES.gatekeeper.email)).toBeVisible();
    // The role badge, not the <option> of the admin's role selector.
    await expect(page.getByText('Gatekeeper', { exact: true }).and(page.locator(':not(option)'))).toBeVisible();
    await expect(page.getByText('Musician:')).toContainText('No');
    await expect(page.getByText('Joined:')).toBeVisible();
    await expect(page.getByText('Last Active:')).toBeVisible();

    const tabs = page.getByRole('tablist', { name: 'Contributions' });
    await expect(page.getByText(SONG_TITLE, { exact: true })).toBeVisible();

    await tabs.getByRole('tab', { name: /Versions/ }).click();
    await expect(page.getByText(VERSION_NAME, { exact: true })).toBeVisible();
    await expect(page.getByText(SONG_TITLE, { exact: true })).toBeVisible();

    await tabs.getByRole('tab', { name: /Playlists/ }).click();
    await expect(page.getByText(PLAYLIST_TITLE, { exact: true })).toBeVisible();
    await expect(page.getByText('Public', { exact: true }).first()).toBeVisible();

    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Users' }).click();
    await page.waitForURL((url) => url.pathname === '/admin/users');
  });

  test('shows musician status for the expert account', { tag: '@scenario:admin-users-musician-shown-musician-status' }, async ({ page }) => {
    await page.goto('/admin/users');
    await userRow(page, ROLES.musician.email).getByRole('link', { name: /View details/ }).click();
    await expect(page.getByText('Expert', { exact: true })).toBeVisible();
    await expect(page.getByText('Musician:')).toContainText('Yes');
  });

  test('an unknown user id shows the not-found page', { tag: '@scenario:admin-users-unknown-user-id-shows-not' }, async ({ page }) => {
    // app/loading.tsx streams the response, so notFound() renders the UI with HTTP 200.
    await page.goto('/admin/users/00000000-0000-4000-a000-000000000000');
    await expect(page.getByRole('heading', { name: 'User Not Found' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to All Users' }).click();
    await page.waitForURL((url) => url.pathname === '/admin/users');
  });
});
