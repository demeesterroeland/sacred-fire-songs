import { test, expect, type Page } from '@playwright/test';
import type pg from 'pg';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import { ROLES } from '../../fixtures/roles';

/**
 * Story 3.6.3 – Admin suspends and reactivates user accounts (#276).
 * Gherkin: testing/bdd/features/admin/admin-suspend-users.feature (@e2e scenarios).
 *
 * These specs never ban a real account in the authentication service: the confirm button of the
 * suspension dialog is only checked, not pressed, and the "suspended" display is set up directly in the
 * database (and restored afterwards). The suspend / reactivate round trip itself, with the Auth ban, is
 * covered by the @seed scenarios and the unit tests.
 */

const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

async function withDb<T>(fn: (client: pg.Client) => Promise<T>): Promise<T> {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.end();
  }
}

async function profileId(email: string): Promise<string> {
  return withDb(async (client) => {
    const { rows } = await client.query<{ id: string }>('SELECT id FROM public.profiles WHERE email = $1', [email]);
    if (!rows[0]) throw new Error(`Seeded profile missing: ${email}`);
    return rows[0].id;
  });
}

async function openDetails(page: Page, email: string) {
  await page.goto('/admin/users');
  await page
    .getByRole('list', { name: 'Registered users' })
    .getByRole('listitem')
    .filter({ hasText: email })
    .getByRole('link', { name: /View details/ })
    .click();
  await page.waitForURL(/\/admin\/users\/[0-9a-f-]{36}$/);
}

test.describe('Admin suspends users', () => {
  test.use({ storageState: ROLES.admin.storage });

  test('cancelling the confirmation changes nothing', async ({ page }) => {
    const id = await profileId(ROLES.member.email);
    const auditBefore = await withDb(async (c) =>
      (await c.query('SELECT count(*)::int AS n FROM public.admin_audit_log WHERE target_user_id = $1', [id])).rows[0].n,
    );

    await openDetails(page, ROLES.member.email);
    await page.getByTestId('admin-suspend').click();

    const dialog = page.getByTestId('admin-suspend-dialog');
    await expect(dialog).toBeVisible();
    // A reason is needed before the confirm button works.
    await expect(page.getByTestId('admin-suspend-confirm')).toBeDisabled();
    await dialog.getByLabel(/Reason/).fill('Only checking the dialog');
    await expect(page.getByTestId('admin-suspend-confirm')).toBeEnabled();

    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByTestId('admin-suspended-badge')).toHaveCount(0);

    const after = await withDb(async (c) => ({
      status: (await c.query('SELECT status FROM public.profiles WHERE id = $1', [id])).rows[0].status,
      audit: (await c.query('SELECT count(*)::int AS n FROM public.admin_audit_log WHERE target_user_id = $1', [id])).rows[0].n,
    }));
    expect(after).toEqual({ status: 'active', audit: auditBefore });
  });

  test('an admin cannot suspend their own account', async ({ page }) => {
    await openDetails(page, ROLES.admin.email);
    await expect(page.getByTestId('admin-suspend')).toHaveCount(0);
    await expect(page.getByTestId('admin-suspend-self')).toBeVisible();
  });

  test.describe('a suspended account', () => {
    let id: string;

    test.beforeAll(async () => {
      id = await profileId(ROLES.gatekeeper.email);
      await withDb((c) =>
        c.query(
          `UPDATE public.profiles SET status = 'suspended', suspended_at = now(), suspension_reason = 'E2E fixture' WHERE id = $1`,
          [id],
        ),
      );
    });

    test.afterAll(async () => {
      await withDb((c) =>
        c.query(
          `UPDATE public.profiles SET status = 'active', suspended_at = NULL, suspended_by = NULL, suspension_reason = NULL WHERE id = $1`,
          [id],
        ),
      );
    });

    test('shows as suspended in the list and the details, with a way back', async ({ page }) => {
      await page.goto('/admin/users');
      const row = page
        .getByRole('list', { name: 'Registered users' })
        .getByRole('listitem')
        .filter({ hasText: ROLES.gatekeeper.email });
      await expect(row.getByTestId('admin-suspended-badge')).toBeVisible();

      await row.getByRole('link', { name: /View details/ }).click();
      await page.waitForURL(/\/admin\/users\/[0-9a-f-]{36}$/);
      await expect(page.getByTestId('admin-suspended-badge')).toBeVisible();
      await expect(page.getByTestId('admin-suspend-reason')).toContainText('E2E fixture');
      await expect(page.getByTestId('admin-reactivate')).toBeVisible();
      await expect(page.getByTestId('admin-suspend')).toHaveCount(0);
    });
  });
});
