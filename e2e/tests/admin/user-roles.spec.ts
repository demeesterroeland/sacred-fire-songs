import { test, expect, type Page } from '@playwright/test';
import { ROLES } from '../../fixtures/roles';

/**
 * Story 3.6.4 – Admin changes a user's role (#277).
 * Gherkin: testing/bdd/features/admin-user-roles.feature (@e2e scenarios).
 *
 * These specs only read: they never confirm a role change, so the seeded accounts keep their roles
 * and the desktop and mobile projects cannot disturb each other. The role change itself, its guards,
 * the audit log and RLS run against the database in the @seed scenarios.
 */

test.use({ storageState: ROLES.admin.storage });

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

test.describe('Admin users – role change (Story 3.6.4)', () => {
  test('cancelling the confirmation changes nothing', async ({ page }) => {
    await openDetails(page, ROLES.member.email);
    const select = page.getByLabel(/^Role of /);
    await expect(select).toHaveValue('member');
    await expect(page.getByRole('button', { name: 'Change role' })).toBeDisabled();

    await select.selectOption('gatekeeper');
    await page.getByRole('button', { name: 'Change role' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('Gatekeeper');
    await dialog.getByRole('button', { name: 'Cancel' }).click();

    await expect(dialog).toHaveCount(0);
    await expect(select).toHaveValue('member');
    await page.reload();
    await expect(page.getByLabel(/^Role of /)).toHaveValue('member');
  });

  test("the role selector is disabled on the admin's own page", { tag: '@scenario:admin-user-roles-role-selector-disabled-admins-own' }, async ({ page }) => {
    await openDetails(page, ROLES.admin.email);
    await expect(page.getByLabel(/^Role of /)).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Change role' })).toHaveCount(0);
    await expect(page.getByText('You cannot change your own role.')).toBeVisible();
  });

  test('the details page shows the history section', { tag: '@scenario:admin-user-roles-details-page-shows-history-section' }, async ({ page }) => {
    await openDetails(page, ROLES.member.email);
    // The header also has a History link; the section is the region it labels.
    await expect(page.getByRole('region', { name: 'History' })).toBeVisible();
  });
});
