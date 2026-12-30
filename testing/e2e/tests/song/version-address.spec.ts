import { test, expect } from '@playwright/test';
import { ROLES } from '../../fixtures/roles';
import { openSongMenu } from '../../fixtures/songMenu';
import { seedVersionedSong, VERSIONED_SONG as IDS, prepareEnglishReader } from '../../fixtures/versionedSong';

/**
 * UX v2 (#375): every version has its own address.
 * Gherkin: testing/bdd/features/reader/version-address.feature (@e2e).
 */

test.beforeAll(seedVersionedSong);
test.beforeEach(({ page }) => prepareEnglishReader(page));

test('5: switching version updates ?version= in place, Share shares it, the first version is clean', { tag: '@scenario:validation-2-switching-version-replaces-address-place' }, async ({ page }) => {
  const phone = page.viewportSize()!.width < 1024;
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    (window as unknown as { __copied: string[] }).__copied = [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (t: string) => (window as unknown as { __copied: string[] }).__copied.push(t) },
    });
  });
  await page.goto(`/songs/${IDS.song}`);
  const historyBefore = await page.evaluate(() => history.length);
  await page.getByRole('radio', { name: 'Simplified' }).click();
  await expect(page.getByRole('radio', { name: 'Simplified' })).toHaveAttribute('aria-checked', 'true');
  await expect(page).toHaveURL(new RegExp(`/songs/${IDS.song}\\?version=${IDS.simplified}$`));
  expect(await page.evaluate(() => history.length)).toBe(historyBefore); // no history entry per switch

  // Phone: Share is in the ⋮ menu. From lg the header has its own Share button (the menu then holds only the reading tools).
  if (phone) {
    const sheet = await openSongMenu(page);
    await sheet.getByRole('button', { name: 'Share Song' }).click();
  } else {
    await page.getByRole('button', { name: 'Share song', exact: true }).click();
  }
  await expect.poll(() => page.evaluate(() => (window as unknown as { __copied: string[] }).__copied.at(-1) ?? '')).toContain(`?version=${IDS.simplified}`);

  await page.reload(); // opening the link shows that version
  await expect(page.getByRole('radio', { name: 'Simplified' })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('radio', { name: 'Original' }).click();
  await expect(page).toHaveURL(new RegExp(`/songs/${IDS.song}$`));
});

test.describe('member', () => {
  test.use({ storageState: ROLES.member.storage });

  test('3 (review): switching version drops a recording link, so a reload shows the version that was chosen', { tag: '@scenario:validation-2-version-switch-drops-recording-link' }, async ({ page }) => {
    await page.goto(`/songs/${IDS.song}?recording=${IDS.recording}`);
    await expect(page.getByRole('radio', { name: 'Original' })).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).first().click().catch(() => {});
    await page.keyboard.press('Escape');
    await page.getByRole('radio', { name: 'Simplified' }).click();
    await expect(page.getByRole('radio', { name: 'Simplified' })).toHaveAttribute('aria-checked', 'true');
    await expect(page).toHaveURL(new RegExp(`\\?version=${IDS.simplified}$`));
    expect(page.url()).not.toContain('recording=');
    await page.reload();
    await expect(page.getByRole('radio', { name: 'Simplified' })).toHaveAttribute('aria-checked', 'true');
  });
});
