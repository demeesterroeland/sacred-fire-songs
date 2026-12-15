import { test, expect } from '@playwright/test';
import { VERSION_LABELS_FIXTURE_IDS as IDS } from '../../fixtures/ids';
import { seedVersionLabels } from '../../fixtures/versionLabels';

/**
 * Story 6.2.6 / G1.1 (#509): each version is named after its songbook or language, in the order original,
 * variants, translations, and four of them fit a 375 px phone without the page scrolling sideways.
 * Gherkin: testing/bdd/features/reader/version-labels.feature (@e2e).
 * Fixture ids in testing/e2e/fixtures/ids.ts; removed by testing/e2e/global-teardown.ts.
 */
test.use({ viewport: { width: 375, height: 812 } });

test.beforeAll(seedVersionLabels);

test('versions are named after their book or language, original first', async ({ page }) => {
  await page.goto(`/songs/${IDS.song}`);
  const options = page.getByTestId('song-version-switch').getByRole('radio');
  await expect(options).toHaveCount(4);
  await expect(options.nth(0)).toHaveText('Songbook A');
  await expect(options.nth(1)).toHaveText('Songbook B');
  await expect(options.nth(2)).toHaveText('Songbook C extended community edition');
  // "Dutch" is the stored name; the label is the language in the app language (English here).
  await expect(options.nth(3)).toHaveText('Dutch');
  await expect(options.nth(0)).toHaveAttribute('aria-checked', 'true');
});

test('four versions fit a 375 px phone: every option reachable, the page never scrolls sideways', { tag: '@scenario:version-labels-many-versions-fit-phone' }, async ({ page }) => {
  await page.goto(`/songs/${IDS.song}`);
  const group = page.getByTestId('song-version-switch').getByRole('radiogroup');
  await expect(group).toBeVisible();
  const options = group.getByRole('radio');
  await expect(options).toHaveCount(4);

  const pageOverflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await pageOverflow()).toBeLessThanOrEqual(0);

  // The strip stays inside the viewport and scrolls on its own when the options are wider than it.
  const box = await group.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375 + 0.5);

  for (let i = 0; i < 4; i++) {
    const option = options.nth(i);
    await option.scrollIntoViewIfNeeded();
    const rect = await option.boundingBox();
    expect(rect!.height, `option ${i} is a 44 px target`).toBeGreaterThanOrEqual(44);
    // Fully inside the viewport once scrolled to, label cut with an ellipsis rather than wrapped.
    expect(rect!.x).toBeGreaterThanOrEqual(-0.5);
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(375 + 0.5);
    const lines = await option.locator('span').evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
    expect(lines, `label ${i} stays on one line`).toBe(1);
    await option.click();
    await expect(option).toHaveAttribute('aria-checked', 'true');
    expect(await pageOverflow()).toBeLessThanOrEqual(0);
  }
});
