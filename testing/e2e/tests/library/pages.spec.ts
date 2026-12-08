import { test, expect, type Page } from '@playwright/test';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import { ROLES } from '../../fixtures/roles';
import { seedVersionedSong, prepareEnglishReader } from '../../fixtures/versionedSong';

/**
 * UX v2 (#375): the Library "+" button, the headings of its sub-pages and the recordings card.
 * Gherkin: testing/bdd/features/library/library-pages.feature (@e2e).
 */
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

const box = async (page: Page, locator: ReturnType<Page['locator']>) => (await locator.boundingBox())!;

test.beforeAll(seedVersionedSong);
test.beforeEach(({ page }) => prepareEnglishReader(page));

test.describe('member', () => {
  test.use({ storageState: ROLES.member.storage });

  test('2: the Library "+" floats bottom right, above the bottom bar, and stays put on scroll', { tag: '@scenario:validation-2-library-floats-bottom-right' }, async ({ page }, testInfo) => {
    test.skip(!/mobile/.test(testInfo.project.name), 'phone only: from lg the Library header has a Create menu and there is no bottom bar');
    await page.goto('/library/playlists');
    const fab = page.getByRole('button', { name: 'Create', exact: true });
    await expect(fab).toBeVisible();
    await expect(fab).toHaveCSS('position', 'fixed');
    const viewport = page.viewportSize()!;
    const nav = await box(page, page.getByTestId('bottom-nav'));
    const before = await box(page, fab);
    expect(viewport.width - (before.x + before.width)).toBeGreaterThanOrEqual(8);
    expect(viewport.width - (before.x + before.width)).toBeLessThanOrEqual(32);
    expect(before.y + before.height).toBeLessThanOrEqual(nav.y); // never over the bottom bar
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(400);
    const after = await box(page, fab);
    expect(Math.abs(after.x - before.x)).toBeLessThan(1);
    await fab.click();
    await expect(page.getByRole('dialog').getByRole('button', { name: 'New Playlist' })).toBeVisible();
  });

  test('3: History, Artists and Shared with me have the same heading size', { tag: '@scenario:validation-2-history-artists-shared-me-share' }, async ({ page }) => {
    const size = async (path: string) => {
      await page.goto(path);
      return page.getByTestId('library-subpage-heading').evaluate((el) => getComputedStyle(el).fontSize);
    };
    const artists = await size('/library/artists');
    expect(await size('/library/recently-viewed')).toBe(artists);
    expect(await size('/library/shared')).toBe(artists);
  });

  test('9: the Your recordings card counts recordings, public and private, not songs', { tag: '@scenario:validation-2-your-recordings-card-true' }, async ({ page }) => {
    const client = localClient({ connectionString: DATABASE_URL });
    await client.connect();
    const counts = async () => {
      const { rows } = await client.query<{ total: number; public: number }>(
        `SELECT count(*)::int AS total, (count(*) FILTER (WHERE r.is_public))::int AS public
           FROM public.user_recordings r JOIN public.profiles p ON p.id = r.user_id WHERE p.email = $1`,
        [ROLES.member.email],
      );
      return rows[0];
    };
    const card = page.getByRole('link', { name: /Your recordings/ });
    const heading = card.locator('p').first();
    const subtitle = card.locator('span.whitespace-nowrap');
    try {
      // Other specs add and remove takes of the member meanwhile: reload until the card and the database agree.
      await expect(async () => {
        const { total, public: shown } = await counts();
        expect(shown, 'the fixture has a public recording').toBeGreaterThan(0);
        expect(total - shown, 'the fixture has a private recording').toBeGreaterThan(0);
        await page.goto('/library/smart');
        await expect(subtitle).toHaveText(`${total} recordings · ${shown} public · ${total - shown} private`, { timeout: 3_000 });
      }).toPass({ timeout: 45_000 });
    } finally {
      await client.end();
    }
    await expect(heading).toContainText('Your recordings');
    // The card's own words; the song titles it lists after them may contain "song".
    for (const part of [heading, subtitle]) await expect(part).not.toContainText(/\bsongs?\b|\btakes?\b|private practice/i);
    await expect(card).not.toContainText(/private practice|\d+ songs?\b/i);
    await expect(page.getByText(/Your takes/)).toHaveCount(0);
  });
});
