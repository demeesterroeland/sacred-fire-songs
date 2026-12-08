import { test, expect, type Page } from '@playwright/test';
import { ROLES } from '../../fixtures/roles';
import { seedVersionedSong, VERSIONED_SONG as IDS, LONG_TITLE, prepareEnglishReader } from '../../fixtures/versionedSong';

/**
 * UX v2 (#375): the full title on a phone and the quiet header buttons on a desktop.
 * Gherkin: testing/bdd/features/reader/song-heading.feature (@e2e).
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

test.beforeAll(seedVersionedSong);
test.beforeEach(({ page }) => prepareEnglishReader(page));

test('6: the full title wraps at the top of the page; the truncated copy shows only after scrolling past it', { tag: '@scenario:validation-2-full-title-wraps-phone' }, async ({ page }, testInfo) => {
  test.skip(!/mobile/.test(testInfo.project.name), 'phone only (#392): from lg the title sits in the sticky desktop header, with no truncated copy');
  await page.goto(`/songs/${IDS.song}`);
  const title = page.getByTestId('song-title');
  await expect(title).toContainText(LONG_TITLE);
  const wrapped = await title.evaluate((el) => ({
    ws: getComputedStyle(el).whiteSpace,
    overflowing: el.scrollWidth > el.clientWidth + 1,
    lines: Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)),
  }));
  expect(wrapped.ws).toBe('normal');
  expect(wrapped.overflowing).toBe(false);
  expect(wrapped.lines).toBeGreaterThanOrEqual(3);
  await expect(page.getByTestId('sticky-song-title')).toBeHidden(); // not while the full title is in view
  await page.evaluate(() => window.scrollBy(0, 700));
  const sticky = page.getByTestId('sticky-song-title');
  await expect(sticky).toBeVisible();
  // The ellipsis is on the text span: the lock or globe sits beside it.
  const clipped = await sticky.locator('span.truncate').evaluate((el) => ({ over: el.scrollWidth > el.clientWidth, to: getComputedStyle(el).textOverflow }));
  expect(clipped).toEqual({ over: true, to: 'ellipsis' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(sticky).toBeHidden();
});

test.describe('admin', () => {
  test.use({ storageState: ROLES.admin.storage });

  test('7: desktop song buttons: Practice is the one accent, Delete and Edit are neutral', { tag: '@scenario:validation-2-song-buttons-desktop-neutral-practice' }, async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: ROLES.admin.storage, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto(`/songs/${IDS.song}`);
    const practice = page.getByTestId('song-header-practice');
    const del = page.getByTestId('song-header-delete');
    const edit = page.getByTestId('song-header-edit');
    await expect(practice).toBeVisible();
    const accent = await rgb(page, 'var(--accent)');
    const danger = await rgb(page, 'var(--danger)');
    await expect(practice).toHaveCSS('background-color', accent);
    for (const b of [del, edit]) {
      const css = await b.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { bg: cs.backgroundColor, color: cs.color, border: cs.borderTopColor };
      });
      for (const v of Object.values(css)) {
        expect(v).not.toBe(accent);
        expect(v).not.toBe(danger);
      }
    }
    // The red appears in the confirmation, not before it. The song is kept.
    await del.click();
    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible();
    await expect(confirm.getByRole('button', { name: 'Yes, Delete' })).toHaveCSS('background-color', danger);
    await confirm.getByRole('button', { name: 'Cancel' }).click();
    await expect(confirm).toHaveCount(0);
    await ctx.close();
  });
});
