import { test, expect } from '@playwright/test';
import { withDb } from '../../fixtures/database';
import { SLOW_PROFILE_FIXTURE_IDS as SLOW } from '../../fixtures/ids';
import { ROLES } from '../../fixtures/roles';

test.describe('Song Detail Timeout & Fallbacks', () => {
  let songUrl: string;

  test.beforeAll(async ({ playwright }) => {
    // Navigate to `/songs` to dynamically discover a valid song URL
    const browser = await playwright.chromium.launch({ channel: 'chrome' });
    const page = await browser.newPage();
    await page.goto('/songs');
    // Grab the href of the first song link
    const firstSongLink = page.locator('a[href^="/songs/"]:not([href="/songs/add"])').first();
    await expect(firstSongLink).toBeVisible();
    const href = await firstSongLink.getAttribute('href');
    if (!href) throw new Error('Could not find a valid song link on /songs');
    songUrl = href;
    await browser.close();
    console.log(`Discovered song URL for timeout tests: ${songUrl}`);
  });

  test.describe('With authenticated session', () => {
    test.use({ storageState: ROLES.member.storage });

    const TITLE = 'E2E Slow Profile Song';
    const LYRIC = 'The river waits for nobody';

    test.beforeAll(async () => {
      await withDb(async (db) => {
        const { rows } = await db.query<{ id: string }>('SELECT id FROM public.profiles WHERE email = $1', [ROLES.member.email]);
        expect(rows, 'the seeded member').toHaveLength(1);
        await db.query(
          `INSERT INTO public.compositions (id, title, original_author, owner_id, is_public, created_at)
           VALUES ($1, $2, 'E2E', $3, false, '2020-01-01') ON CONFLICT (id) DO NOTHING`,
          [SLOW.song, TITLE, rows[0].id]
        );
        await db.query(
          `INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id, key, capo, youtube_url, spotify_url, soundcloud_url)
           VALUES ($1, $2, 'Original', $3, $4, 'G', 0, $5, $6, NULL) ON CONFLICT (id) DO NOTHING`,
          [SLOW.version, SLOW.song, `[G]${LYRIC}`, rows[0].id, 'https://www.youtube.com/watch?v=dbbZGLR_e20', 'https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH']
        );
      });
    });

    // useAuth reads the session locally (getSession) and races the profile
    // lookup against a 5s timeout. A hanging profile request must not keep
    // the song page on its skeleton, and must not sign the member out.
    test('Slow profile lookup does not block the song page', { tag: '@scenario:song-youtube-spotify-but-no' }, async ({ page }) => {
      let lookups = 0;
      await page.route('**/rest/v1/profiles?*', async () => {
        lookups++;
        await new Promise(() => {}); // never resolves
      });

      await page.goto(`/songs/${SLOW.song}`);
      await expect(page.getByTestId('song-skeleton')).toBeVisible();

      // The page keeps its skeleton until the 5 s limit of the lookup, then renders the song.
      await expect(page.getByTestId('lyric-line').filter({ hasText: LYRIC })).toBeVisible({ timeout: 15000 });
      await expect(page.getByTestId('song-skeleton')).toHaveCount(0);
      await expect(page.getByTestId('song-meta-lines')).toContainText('Key G');
      await expect(page.locator('h2', { hasText: 'Taking too long' })).toHaveCount(0);
      expect(lookups, 'the page asked for the profile and got no answer').toBeGreaterThan(0);

      // Still signed in, in the header and on the song page itself: only the owner gets an edit link.
      await expect(page.getByRole('button', { name: 'Account menu' })).toBeVisible();
      await expect(page.locator(`a[href^="/songs/${SLOW.song}/edit"]`).first()).toBeAttached();
    });
  });

  test.describe('Without session', () => {
    // The song query has its own timeout plus one retry, and the page has a 10s
    // skeleton timeout. Whichever fires first, a hanging song request must end
    // in a Retry screen instead of an endless skeleton.
    test('Hanging song request ends in a Retry screen, not an endless skeleton', async ({ page }) => {
      await page.route('**/rest/v1/compositions?*', async () => {
        await new Promise(() => {}); // never resolves
      });

      await page.goto(songUrl);

      const errorHeading = page.locator('h2', { hasText: /Taking too long|Couldn't load this song/ });
      await expect(errorHeading).toBeVisible({ timeout: 20000 });
      await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
      await expect(page.getByTestId('song-skeleton')).toHaveCount(0);
    });
  });
});
