import { test, expect, Page, Locator } from '@playwright/test';
import type pg from 'pg';
import { ROLES, passwordFor } from '../../fixtures/roles';
import { clickPractice, openPracticeRecordTab } from '../../fixtures/songActions';
import { withDb, withDbLock } from '../../fixtures/database';
import { clearTakeEvents, playingTakes, silentWav, takeEvents, trackTakeAudio } from '../../fixtures/takeAudio';
import { RECORDING_FIXTURE_IDS as IDS } from '../../fixtures/ids';

// Set up fake media/mic devices for the chromium instances in this test file
test.use({
  launchOptions: {
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-stream',
    ],
  },
});

// Owner actions sit in the row's "More actions" bottom sheet (Story 6.1.17 / G4.4); the sheet renders in a portal.
async function recordingAction(page: Page, row: Locator, name: string) {
  await row.locator('button[aria-label="More actions"]').click();
  return page.getByRole('dialog').getByRole('button', { name, exact: true });
}

const closeDrawer = (page: Page) =>
  page.getByTestId('practice-drawer').getByRole('button', { name: 'Close', exact: true }).click();

const takeName = (page: Page) => page.getByRole('textbox', { name: 'Recording Name (e.g. Recording 1)' });

const takeRow = (page: Page, name: string) =>
  page.getByRole('heading', { name, exact: true }).locator('xpath=ancestor::div[contains(@class, "group")][1]');

/** A name that e2e/global-teardown.ts recognises, different in each worker. */
const uniqueName = (kind: 'Practice' | 'Uploaded File' | 'Continuity Test') =>
  `E2E ${kind} - ${Date.now()}${test.info().parallelIndex}`;

async function openRecorder(page: Page, songId: string) {
  await page.goto(`/songs/${songId}`);
  await openPracticeRecordTab(page);
  await expect(page.getByRole('button', { name: 'Upload File' })).toBeVisible({ timeout: 10_000 });
}

async function chooseFile(page: Page, file: string | { name: string; mimeType: string; buffer: Buffer }) {
  await page.getByRole('button', { name: 'Upload File' }).click();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: /Click to select an audio file/ }).click();
  await (await chooser).setFiles(file);
}

/** Start the recorder (it counts in 3-2-1 first) and wait until it records. */
async function startRecording(page: Page) {
  await page.getByRole('button', { name: 'Start recording' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Recording...' })).toBeVisible({ timeout: 10_000 });
}

/** Stop, then wait for the default name: the recorder fills it in just after the field appears. */
async function stopRecording(page: Page) {
  await page.getByRole('button', { name: 'Stop recording' }).click();
  await expect(takeName(page)).toHaveValue(/^Recording - /);
}

const savedTakes = (db: pg.Client, name: string) =>
  db.query('SELECT id FROM public.user_recordings WHERE recording_name = $1', [name]).then((r) => r.rowCount);

const dropTake = (name: string) =>
  withDb((db) => db.query('DELETE FROM public.user_recordings WHERE recording_name = $1', [name]));

/** The two private fixture songs of RECORDING_FIXTURE_IDS, old enough to stay off the "recent" lists. */
async function seedRecordingSongs(db: pg.Client) {
  for (const [song, version, title, role] of [
    [IDS.song, IDS.version, 'E2E Recording Song', 'member'],
    [IDS.parkingSong, IDS.parkingVersion, 'E2E Parked Takes', 'admin'],
  ] as const) {
    const { rows } = await db.query<{ id: string }>('SELECT id FROM public.profiles WHERE email = $1', [ROLES[role].email]);
    if (!rows[0]) throw new Error(`Seeded profile missing: ${ROLES[role].email}`);
    await db.query(
      `INSERT INTO public.compositions (id, title, original_author, owner_id, is_public, created_at)
       VALUES ($1, $2, 'E2E Author', $3, false, '2020-01-01')
       ON CONFLICT (id) DO NOTHING`,
      [song, title, rows[0].id]
    );
    await db.query(
      `INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
       VALUES ($1, $2, 'E2E Version', '{title: E2E}', $3)
       ON CONFLICT (id) DO NOTHING`,
      [version, song, rows[0].id]
    );
  }
}

test.describe('Private Rehearsal Audio Recording (Story 4.6.1)', () => {
  // Opt-in playback check for a private preview environment.
  test.describe('Preview rehearsal playback @headed', () => {
    const previewBaseUrl = process.env.PREVIEW_URL ?? '';

    test.skip(!previewBaseUrl, 'PREVIEW_URL is not set');

    test('Verify both real uploaded recordings play cleanly without error on Preview', async ({ page }) => {
      const failedRequests: string[] = [];

      page.on('console', (message) => {
        console.log(`[Browser Console ${message.type()}]: ${message.text()}`);
      });

      page.on('response', (response) => {
        if (response.status() >= 400) {
          failedRequests.push(`${response.request().method()} ${response.url()}`);
        }
      });

      await page.goto(`${previewBaseUrl}/auth/login`);
      await page.waitForLoadState('networkidle');

      const passwordTab = page.getByRole('button', { name: 'Sign in with password' });
      if (await passwordTab.isVisible({ timeout: 5000 })) {
        await passwordTab.click();
      }

      const email = page.locator('#email');
      const password = page.locator('#password');
      if (await email.isVisible({ timeout: 5000 })) {
        await email.fill(ROLES.member.email);
        await password.fill(passwordFor('member'));
        await page.getByRole('button', { name: 'Sign In', exact: true }).click();
        await page.waitForURL((url) => url.pathname === '/', { timeout: 10000 }).catch(() => {});
      }

      await page.goto(`${previewBaseUrl}/songs/6ba02979-174c-4121-ae0a-b5c0a759616b`);
      await page.waitForLoadState('networkidle');
      await clickPractice(page);

      await page.locator('[data-testid="practice-tab-record"]').first().click();
      await page.waitForTimeout(1000);

      for (const title of ['Santa Maria', 'Echa wanbli']) {
        const track = page.locator('h4', { hasText: title }).first();
        await track.scrollIntoViewIfNeeded();
        await expect(track).toBeVisible({ timeout: 10000 });
        await track.locator('xpath=following::button[1]').click();
        await page.waitForTimeout(3000);
      }

      await expect(page.locator('text="Failed to play recording audio."')).toBeHidden();
      expect(failedRequests).toEqual([]);
    });
  });

  async function openRecordingsDrawer(page: Page) {
    await clickPractice(page, 10000);

    // Wait for drawer to slide in and stabilize in viewport
    const drawerTitle = page.getByTestId('practice-drawer');
    await expect(drawerTitle).toBeVisible({ timeout: 10000 });
    await page.waitForTimeout(1000);
  }

  test.describe('As Guest User with Reference Media @headed', () => {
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
    });

    test('Can view reference media embeds but is prompted to login to record', { tag: '@scenario:song-guest-cannot-record' }, async ({ page }) => {
      // Mock the song query to ensure we have media URLs.
      // Supabase .single() sends Accept: application/vnd.pgrst.object+json
      // and expects a plain JSON object back (not an array).
      await page.route('**/rest/v1/compositions?*', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/vnd.pgrst.object+json',
          body: JSON.stringify({
            title: "Danza del Cielo Curandero",
            original_author: "Herbert Quinteros",
            owner_id: "some-owner-id",
            is_public: true,
            has_chords: true,
            has_melody: false,
            song_versions: [
              {
                id: "mock-version-id",
                version_name: "Standard Version",
                content_chordpro: "{title: Danza del Cielo Curandero}\n[G]Hello [C]World",
                key: "G",
                capo: 0,
                tuning: "Standard",
                youtube_url: "https://www.youtube.com/watch?v=dbbZGLR_e20",
                spotify_url: "https://open.spotify.com/track/2HZQQ8PriDD1z7tcvAU9KH",
                soundcloud_url: "https://soundcloud.com/user-778401370/la-curandera",
                melody_notation: null
              }
            ],
            song_category_map: []
          })
        });
      });

      await page.goto(songUrl);

      // Open recordings drawer
      await openRecordingsDrawer(page);

      // Verify rehearsal drawer slides up (framer-motion spring animation takes ~500ms)
      const drawerTitle = page.getByTestId('practice-drawer');
      await expect(drawerTitle).toBeVisible({ timeout: 8000 });

      // Verify tabs exist because the song has media
      const voiceRecorderTab = page.locator('[data-testid="practice-tab-record"]');
      const referenceTracksTab = page.locator('[data-testid="practice-tab-listen"]');
      await expect(voiceRecorderTab).toBeVisible();
      await expect(referenceTracksTab).toBeVisible();

      // The "Practice" button opens the drawer on the Record tab
      await expect(voiceRecorderTab).toHaveAttribute('aria-selected', 'true');
      await referenceTracksTab.click();
      await expect(referenceTracksTab).toHaveAttribute('aria-selected', 'true');

      // Verify that media selector buttons are present for both YouTube and Spotify
      const ytBtn = page.locator('button:has-text("YouTube")');
      const spotifyBtn = page.locator('button:has-text("Spotify")');
      await expect(ytBtn).toBeVisible();
      await expect(spotifyBtn).toBeVisible();

      // YouTube is default media, verify iframe player is rendered
      const ytPlayer = page.locator('iframe[title="YouTube video player"]');
      await expect(ytPlayer).toBeVisible();
      await expect(ytPlayer).toHaveAttribute('src', /youtube\.com\/embed/);

      // Click "Spotify" selector and verify Spotify iframe player shows up
      await spotifyBtn.click();
      const spotifyPlayer = page.locator('iframe[src*="spotify.com/embed"]');
      await expect(spotifyPlayer).toBeVisible();

      // Switch to "Record" tab
      await voiceRecorderTab.click();

      // Verify that the unified GuestGate (Story 6.1.26) covers the recorder
      const gate = page.locator('[data-testid="guest-gate"][data-feature="recorder"]');
      await expect(gate).toBeVisible();
      await expect(gate.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', /\/auth\/login\?next=/);
    });
  });

  test.describe('As Authenticated Member', () => {
    test.use({ storageState: ROLES.member.storage });

    test.beforeAll(async () => {
      await withDb(seedRecordingSongs);
    });

    // Full record/save/play/delete flows: slower than the default 30s on mobile
    test.beforeEach(() => {
      test.slow();
    });

    test('Records a take on the first song, then plays, downloads and deletes it @smoke', { tag: '@scenario:song-recording-playing-downloading-deleting-take' }, async ({ page, isMobile }) => {
      await trackTakeAudio(page);
      await page.goto('/songs');
      const firstRow = page.getByTestId('song-list').getByTestId('song-row').first();
      const songId = (await firstRow.locator('> a').getAttribute('href'))!.replace('/songs/', '');

      // Desktop and mobile record on the same song: one at a time.
      await withDbLock('e2e-first-song-takes', async (db) => {
        // Given: the first song has no recordings. The seeded takes wait on a private fixture song.
        const { rows: parked } = await db.query<{ id: string; version: string }>(
          `UPDATE public.user_recordings r SET song_version_id = $2 FROM public.song_versions v
            WHERE v.id = r.song_version_id AND v.composition_id = $1
            RETURNING r.id, v.id AS version`,
          [songId, IDS.parkingVersion]
        );
        const name = uniqueName('Practice');
        try {
          await page.goto(`/songs/${songId}`);
          await openPracticeRecordTab(page);

          // When the member records a take and saves it
          await startRecording(page);
          await expect(page.getByText('00:02', { exact: true })).toBeVisible();
          await stopRecording(page);
          await takeName(page).fill(name);
          await page.getByRole('button', { name: 'Save Recording' }).click();
          const row = takeRow(page, name);
          await expect(row).toBeVisible({ timeout: 15_000 });

          // Then the Practice button shows the availability dot
          await closeDrawer(page);
          await expect(page.getByTestId(isMobile ? 'song-action-practice-dot' : 'song-header-practice-dot')).toBeVisible();

          // When the member re-opens the drawer, the Record tab shows the number "1"
          await openPracticeRecordTab(page);
          await expect(page.getByTestId('practice-tab-record-count')).toHaveText('1');

          // And the take can be played: its audio really advances
          await row.locator('button[title="Play"]').click();
          await expect.poll(async () => (await playingTakes(page))[0]?.position ?? 0).toBeGreaterThan(0.2);

          // downloaded as ".webm"
          const download = page.waitForEvent('download');
          await (await recordingAction(page, row, 'Download recording')).click();
          expect((await download).suggestedFilename()).toMatch(/\.webm$/);

          // and deleted
          await (await recordingAction(page, row, 'Delete recording')).click();
          await page.getByRole('button', { name: 'Yes, delete' }).click();
          await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(0, { timeout: 10_000 });
          await expect.poll(() => savedTakes(db, name)).toBe(0);
        } finally {
          // The seeded takes are parked, so what the member still has on this song is from this test.
          await db.query(
            `DELETE FROM public.user_recordings r USING public.song_versions v, public.profiles p
              WHERE v.id = r.song_version_id AND p.id = r.user_id AND v.composition_id = $1 AND p.email = $2`,
            [songId, ROLES.member.email]
          );
          for (const take of parked) {
            await db.query('UPDATE public.user_recordings SET song_version_id = $2 WHERE id = $1', [take.id, take.version]);
          }
        }
      });
    });

    test('Can explicitly upload a file from disk and play it back', { tag: '@scenario:song-uploading-audio-file-recording' }, async ({ page }) => {
      await trackTakeAudio(page);
      await openRecorder(page, IDS.song);
      await chooseFile(page, 'e2e/fixtures/dummy-audio.wav');

      // Then the recording name defaults to the file name without its extension
      await expect(takeName(page)).toHaveValue('dummy-audio');

      // A name of its own, so that parallel workers do not see each other's take
      const name = uniqueName('Uploaded File');
      try {
        await takeName(page).fill(name);
        await page.getByRole('button', { name: 'Save Recording' }).click();
        const row = takeRow(page, name);
        await expect(row).toBeVisible({ timeout: 15_000 });

        await row.locator('button[title="Play"]').click();
        await expect.poll(async () => (await playingTakes(page))[0]?.position ?? 0).toBeGreaterThan(0.2);

        // And it downloads with the ".wav" extension
        const download = page.waitForEvent('download');
        await (await recordingAction(page, row, 'Download recording')).click();
        expect((await download).suggestedFilename()).toMatch(/\.wav$/);

        await (await recordingAction(page, row, 'Delete recording')).click();
        await page.getByRole('button', { name: 'Yes, delete' }).click();
        await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(0, { timeout: 10_000 });
      } finally {
        await dropTake(name);
      }
    });

    test('Automatically stops recording at 3 minutes', { tag: '@scenario:song-recording-limits' }, async ({ page }) => {
      await openRecorder(page, IDS.song);
      // One timer tick every 10 ms instead of every second (components/song/AudioRecorder.tsx).
      await page.evaluate(() => {
        (window as unknown as { __E2E_FAST_TIMER__: boolean }).__E2E_FAST_TIMER__ = true;
      });
      await page.getByRole('button', { name: 'Start recording' }).click();

      // Nobody presses Stop: the recorder stops by itself at 03:00
      await expect(page.getByRole('status').filter({ hasText: 'Review your recording' })).toBeVisible({ timeout: 20_000 });
      await expect(page.getByText('03:00', { exact: true })).toBeVisible();
      await expect(page.getByText('Recording automatically stopped at the 3-minute limit.')).toBeVisible();
    });

    test('Blocks saving a recorded take larger than 10 MB', { tag: '@scenario:song-recording-limits' }, async ({ page }) => {
      await openRecorder(page, IDS.song);
      await startRecording(page);
      await expect(page.getByText('00:01', { exact: true })).toBeVisible();

      // Recording 10 MB takes far too long: the take that Stop builds reports 11 MB.
      await page.evaluate(() => {
        window.Blob = class extends window.Blob {
          get size() {
            return 11 * 1024 * 1024;
          }
        };
      });
      await stopRecording(page);

      const name = uniqueName('Practice');
      try {
        await takeName(page).fill(name);
        await page.getByRole('button', { name: 'Save Recording' }).click();
        await expect(page.getByRole('alert').filter({ hasText: 'File size exceeds the 10 MB limit.' })).toBeVisible();
        expect(await withDb((db) => savedTakes(db, name))).toBe(0);
      } finally {
        await dropTake(name);
      }
    });

    test('Refuses an audio file larger than 25 MB', { tag: '@scenario:song-recording-limits' }, async ({ page }) => {
      await openRecorder(page, IDS.song);
      await chooseFile(page, { name: 'e2e-too-large.wav', mimeType: 'audio/wav', buffer: Buffer.alloc(25 * 1024 * 1024 + 1) });

      await expect(page.getByRole('alert').filter({ hasText: 'Audio file size exceeds the 25 MB limit.' })).toBeVisible();
      // The file is not taken over: there is nothing to name or save.
      await expect(takeName(page)).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Save Recording' })).toHaveCount(0);
    });

    test('Playback continues when drawer toggles', { tag: '@scenario:song-mini-player-keeps-playing-while' }, async ({ page }) => {
      await trackTakeAudio(page);
      await openRecorder(page, IDS.song);
      await chooseFile(page, { name: 'silence.wav', mimeType: 'audio/wav', buffer: silentWav(60) });

      const name = uniqueName('Continuity Test');
      try {
        await takeName(page).fill(name);
        await page.getByRole('button', { name: 'Save Recording' }).click();
        const row = takeRow(page, name);
        await expect(row).toBeVisible({ timeout: 15_000 });

        // Given a recording is playing in the mini player
        await row.locator('button[title="Play"]').click();
        const bar = page.getByTestId('bottom-mini-player');
        await expect(bar).toBeVisible();
        await expect.poll(async () => (await playingTakes(page))[0]?.position ?? 0).toBeGreaterThan(1);
        await clearTakeEvents(page);
        const [before] = await playingTakes(page);

        // When the drawer is closed and reopened
        await closeDrawer(page);
        await expect(page.getByTestId('practice-drawer')).toBeHidden();
        await expect(bar).toBeVisible();
        await page.getByTestId('mini-expand-btn').click();
        await expect(page.getByTestId('practice-drawer')).toBeVisible();
        await expect(row.locator('svg.lucide-pause')).toBeVisible();

        // Then playback continues from the same position: the same element, further on by no more than the time
        // that passed, never paused, rewound or reloaded.
        const [after] = await playingTakes(page);
        expect(after.index).toBe(before.index);
        expect(after.position).toBeGreaterThan(before.position);
        expect(after.position - before.position).toBeLessThanOrEqual((after.at - before.at) / 1000 + 0.5);
        expect(await takeEvents(page)).toEqual([]);

        await (await recordingAction(page, row, 'Delete recording')).click();
        await page.getByRole('button', { name: 'Yes, delete' }).click();
        await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(0, { timeout: 10_000 });
      } finally {
        await dropTake(name);
      }
    });
  });
});
