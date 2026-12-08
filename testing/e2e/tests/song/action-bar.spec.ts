import { test, expect, type Page } from '@playwright/test';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import { ROLES } from '../../fixtures/roles';
import { ACTION_BAR_FIXTURE_IDS as OWNED } from '../../fixtures/ids';
import { openSongMenu } from '../../fixtures/songMenu';

/**
 * Story 6.1.9 / G2.4 (#393): sticky Practice · Playlist · ♥ action bar on the song page (phones).
 * Gherkin: testing/bdd/features/reader/song-action-bar.feature (@e2e). Read-only: seeded public songs, and one fixture
 * song of the member (fixed ids, removed by testing/e2e/global-teardown.ts).
 * The seed's anchor songs always include one public one-version song with media and one without
 * (scripts/db/random-seeder.mjs, pinned by testing/contracts/vitest/e2e/actionBarSpecNoVacuousSkip.test.ts). A test whose
 * song is missing fails instead of skipping, so the spec can never pass vacuously (#601, #393).
 */
const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

test.use({ viewport: { width: 390, height: 844 } });
test.describe.configure({ timeout: 90_000 });

let withMedia = '';
let withoutMedia = '';

test.beforeAll(async () => {
  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    const pick = async (hasMedia: boolean) => {
      const { rows } = await client.query<{ id: string }>(
        `SELECT c.id FROM public.compositions c
          WHERE c.is_public
            -- one version only: the page decides on media from the version it shows first
            AND (SELECT count(*) FROM public.song_versions v WHERE v.composition_id = c.id) = 1
            AND ${hasMedia ? '' : 'NOT'} EXISTS (
              SELECT 1 FROM public.song_versions v
               WHERE v.composition_id = c.id
                 AND (coalesce(v.youtube_url, '') <> '' OR coalesce(v.spotify_url, '') <> '' OR coalesce(v.soundcloud_url, '') <> ''))
          ORDER BY c.title LIMIT 1`,
      );
      return rows[0]?.id ?? '';
    };
    withMedia = await pick(true);
    withoutMedia = await pick(false);

    // The member's own song, long enough that auto-scroll is offered. An old date keeps it out of "Recently added".
    await client.query(
      `INSERT INTO public.compositions (id, title, original_author, owner_id, is_public, has_chords, has_melody, created_at)
       SELECT $1::uuid, 'E2E Action Bar Owned Song', 'E2E Author', id, true, false, false, '2025-01-01T00:00:00Z'
         FROM public.profiles WHERE email = $2
       ON CONFLICT (id) DO UPDATE SET owner_id = EXCLUDED.owner_id, is_public = true`,
      [OWNED.song, ROLES.member.email],
    );
    await client.query(
      `INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
       SELECT $1::uuid, $2::uuid, 'E2E Version', $3, id FROM public.profiles WHERE email = $4
       ON CONFLICT (id) DO UPDATE SET content_chordpro = EXCLUDED.content_chordpro`,
      [OWNED.version, OWNED.song, Array.from({ length: 40 }, (_, i) => `Fire line ${i + 1}`).join('\n'), ROLES.member.email],
    );
  } finally {
    await client.end();
  }
});

async function openSong(page: Page, id: string) {
  expect(id, 'the seed has a public one-version song of the shape this test needs').toMatch(/^[0-9a-f-]{36}$/);
  await page.goto(`/songs/${id}`);
  await page.evaluate(() => localStorage.setItem('sacred-fire-songs-locale', 'en'));
  await page.reload();
  await expect(page.getByTestId('song-action-bar')).toBeVisible({ timeout: 20_000 });
}

/** The page is short on some seeds: make it long enough to scroll. */
async function makeScrollable(page: Page) {
  await page.evaluate(() => {
    document.body.style.minHeight = '4000px';
  });
}

test.describe('Member @story-6.1.9', () => {
  test.use({ storageState: ROLES.member.storage });

  test('shows three labelled 44 px actions, labels at least 12 px', async ({ page }) => {
    await openSong(page, withoutMedia);
    for (const id of ['song-action-practice', 'song-action-playlist', 'song-action-favorite']) {
      const action = page.getByTestId(id);
      await expect(action).toBeVisible();
      const box = await action.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      const fontPx = await action.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(fontPx).toBeGreaterThanOrEqual(12);
    }
    await expect(page.getByTestId('song-action-practice')).toContainText('Practice');
    await expect(page.getByTestId('song-action-playlist')).toContainText('Playlist');
  });

  test('two taps to the recorder when the song has no media: Practice opens on Record', async ({ page }) => {
    await openSong(page, withoutMedia);
    await page.getByTestId('song-action-practice').click(); // tap 1
    await expect(page.getByRole('button', { name: 'Upload File' })).toBeVisible({ timeout: 10_000 });
  });

  test('two taps to the recorder when the song has media: Practice → Record', { tag: '@scenario:6.1.9-two-taps-recorder' }, async ({ page }) => {
    await openSong(page, withMedia);
    await page.getByTestId('song-action-practice').click(); // tap 1: opens on Listen
    await expect(page.getByTestId('practice-tab-listen')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('button', { name: 'Upload File' })).toBeHidden();
    await page.getByTestId('practice-tab-record').click(); // tap 2
    await expect(page.getByRole('button', { name: 'Upload File' })).toBeVisible();
  });

  test('the ⋮ menu keeps the song actions and reading tools, but not Practice, Playlist or Favorites', { tag: '@scenario:6.1.9-menu-keeps-song-actions-reading' }, async ({ page }) => {
    await openSong(page, OWNED.song);
    const sheet = await openSongMenu(page);
    const share = sheet.getByRole('button', { name: 'Share Song' });
    const edit = sheet.getByRole('link', { name: 'Edit Song' });
    const remove = sheet.getByRole('button', { name: 'Delete Song' });
    const scroll = sheet.getByRole('group', { name: 'Auto-scroll' });
    const awake = sheet.getByRole('switch', { name: 'Screen stays on' });
    // Share, Edit and Delete first, then the reading tools and the screen switch.
    const inOrder = [share, edit, remove, scroll, awake];
    const tops: number[] = [];
    for (const item of inOrder) {
      await expect(item).toBeVisible();
      tops.push((await item.boundingBox())!.y);
    }
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
    for (const gone of [/practice/i, /playlist/i, /favou?rite/i]) {
      await expect(sheet.getByRole('button', { name: gone })).toHaveCount(0);
      await expect(sheet.getByRole('link', { name: gone })).toHaveCount(0);
    }
  });

  test('the bar sits above the bottom nav and rises with the mini player', async ({ page }) => {
    await openSong(page, withoutMedia);
    // On a song page the bottom nav slides away 3 s after the last touch (auto-hide, on by default) and the bar
    // then sits lower, so "rises by 56 px" depends on how long the test took: the other cause of this test's
    // flakiness. Keep the nav on screen (the preference is the supported way).
    await page.evaluate(() => {
      const key = 'sacred-fire-songs-preferences';
      const prefs = JSON.parse(localStorage.getItem(key) ?? '{}');
      localStorage.setItem(key, JSON.stringify({ ...prefs, autoHideBottomNav: false }));
    });
    await page.reload();
    await expect(page.getByTestId('song-action-bar')).toBeVisible({ timeout: 20_000 });
    const bar = page.getByTestId('song-action-bar');
    const nav = page.getByTestId('bottom-nav');
    await expect(nav).toBeVisible();
    const barBox = (await bar.boundingBox())!;
    const navBox = (await nav.boundingBox())!;
    expect(barBox.y + barBox.height).toBeLessThanOrEqual(navBox.y + 1);

    // Simulate the mini player (56 px bar on top of the nav): the bar rises above it.
    // The Practice panel clears `--mini-player-h` in an effect when it mounts (no player is playing). That runs
    // after hydration, which can be a second or more after the bar is already visible, and it wipes a value set
    // earlier: the cause of this test's flakiness. Wait until the panel has hydrated and its effects have run,
    // then simulate the mini player.
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-testid="practice-drawer"]');
      return !!el && Object.keys(el).some((k) => k.startsWith('__reactFiber'));
    });
    await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    const before = barBox.y;
    // The value can still be wiped if the effect was late: set it, check the bar rises and stays up, else set it again.
    await expect(async () => {
      await page.evaluate(() => {
        document.documentElement.style.setProperty('--mini-player-h', 'calc(3.5rem + var(--bottom-nav-height, 3.5rem))');
      });
      await expect.poll(async () => (await bar.boundingBox())!.y, { timeout: 2_000 }).toBeLessThanOrEqual(before - 55);
      await page.waitForTimeout(600);
      expect((await bar.boundingBox())!.y).toBeLessThanOrEqual(before - 55);
    }).toPass({ timeout: 20_000 });
  });

  test('reserves its height on the page so the last lines are not covered', async ({ page }) => {
    await openSong(page, withoutMedia);
    const reserved = await page.evaluate(() => document.documentElement.style.getPropertyValue('--action-bar-h'));
    expect(reserved).toBe('3.5rem');
  });

  test('hides when scrolling down and shows when scrolling up', async ({ page }) => {
    await openSong(page, withoutMedia);
    await makeScrollable(page);
    const bar = page.getByTestId('song-action-bar');
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(bar).toHaveAttribute('data-visible', 'false');
    await expect(bar).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, 500));
    await expect(bar).toHaveAttribute('data-visible', 'true');
    await expect(bar).toBeVisible();
  });

  test('stays visible while scrolling when the auto-hide preference is off', async ({ page }) => {
    await openSong(page, withoutMedia);
    await page.evaluate(() => {
      const key = 'sacred-fire-songs-preferences';
      const prefs = JSON.parse(localStorage.getItem(key) ?? '{}');
      localStorage.setItem(key, JSON.stringify({ ...prefs, autoHideBottomNav: false }));
    });
    await page.reload();
    await expect(page.getByTestId('song-action-bar')).toBeVisible({ timeout: 20_000 });
    await makeScrollable(page);
    await page.evaluate(() => window.scrollTo(0, 800));
    await expect(page.getByTestId('song-action-bar')).toHaveAttribute('data-visible', 'true');
    // The bar must still clear the nav, which now stays on screen.
    const barBox = (await page.getByTestId('song-action-bar').boundingBox())!;
    const navBox = (await page.getByTestId('bottom-nav').boundingBox())!;
    expect(barBox.y + barBox.height).toBeLessThanOrEqual(navBox.y + 1);
  });
});

test.describe('Guest @story-6.1.9', () => {
  test('the heart opens the favourites gate with the current path in next=', { tag: '@scenario:6.1.9-guest-taps-heart' }, async ({ page }) => {
    await openSong(page, withoutMedia);
    await page.getByTestId('song-action-favorite').click();
    const gate = page.locator('[data-testid="guest-gate"][data-feature="favourites"]');
    await expect(gate).toBeVisible();
    await expect(gate.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      new RegExp(`/auth/login\\?next=%2Fsongs%2F${withoutMedia}`),
    );
  });

  test('Playlist opens the add-to-playlist gate with the current path in next=', { tag: '@scenario:6.1.9-guest-taps-playlist' }, async ({ page }) => {
    await openSong(page, withoutMedia);
    await page.getByTestId('song-action-playlist').click();
    const gate = page.locator('[data-testid="guest-gate"][data-feature="addToPlaylist"]');
    await expect(gate).toBeVisible();
    await expect(gate).toContainText('Sign in to add songs to playlists');
    await expect(gate.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      new RegExp(`/auth/login\\?next=%2Fsongs%2F${withoutMedia}`),
    );
  });

  test('Practice opens the drawer on Listen; Record shows the recorder gate', async ({ page }) => {
    await openSong(page, withoutMedia);
    await page.getByTestId('song-action-practice').click();
    // A guest cannot record: Practice opens on Listen (public takes), Record keeps the gate (#405).
    await expect(page.getByTestId('guest-public-takes')).toBeVisible({ timeout: 10_000 });
    await page.getByTestId('practice-tab-record').dispatchEvent('click');
    await expect(page.locator('[data-testid="guest-gate"][data-feature="recorder"]')).toBeVisible({ timeout: 10_000 });
  });
});
