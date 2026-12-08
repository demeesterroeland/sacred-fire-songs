// Story 8.1.2 (#708) — testing/bdd/features/profile/access-tokens.feature, "The tab is hidden when MCP is off".
// MCP is off on the server under test (no MCP_ENABLED), the default for every install. Read-only.
import { test, expect } from '@playwright/test';
import { ROLES } from '../../fixtures/roles';

test.describe('access tokens with MCP off', () => {
  test.use({ storageState: ROLES.member.storage });

  test('the settings have no Access tokens tab and its deep link opens Profile', { tag: '@scenario:8.1.2-tab-hidden-when-mcp-off' }, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('sacred-fire-songs-locale', 'en'));
    await page.goto('/account/settings?tab=tokens');

    await expect(page.getByRole('heading', { name: 'Account Settings' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Profile', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Access tokens' })).toHaveCount(0);
  });
});
