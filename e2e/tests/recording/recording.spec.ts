import { test, expect, Page, Locator } from '@playwright/test';
import { ROLES, passwordFor } from '../../fixtures/roles';
import { clickPractice } from '../../fixtures/songActions';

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

test.describe('Private Rehearsal Audio Recording (Story 4.6.1) @headed', () => {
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
    console.log(`Discovered song URL for rehearsal recording E2E: ${songUrl}`);
  });

  // Opt-in playback check for a private preview environment.
  test.describe('Preview rehearsal playback', () => {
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

  test.describe('As Guest User with Reference Media', () => {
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

    // Full record/save/play/delete flows: slower than the default 30s on mobile
    test.beforeEach(() => {
      test.slow();
    });

    test('Can open record drawer, capture fake mic stream, play back, upload, and delete @smoke', async ({ page, isMobile }) => {
      page.on('console', (msg) => {
        console.log(`[Browser Console ${msg.type()}]: ${msg.text()}`);
      });
      await page.goto(songUrl);
      await page.waitForLoadState('networkidle');

      // Open recordings drawer
      await openRecordingsDrawer(page);

      // Verify rehearsal drawer slides up
      const drawerTitle = page.getByTestId('practice-drawer');
      await expect(drawerTitle).toBeVisible({ timeout: 8000 });
      await page.waitForTimeout(500);

      // Switch to Record tab if tabs exist (Listen is active by default in Issue 187)
      const voiceRecorderTab = page.locator('[data-testid="practice-tab-record"]').first();
      if (await voiceRecorderTab.isVisible({ timeout: 5000 }).catch(() => false)) {
        await voiceRecorderTab.click({ force: true });
        const recordPrompt = page.locator('h3:has-text("Ready to record")');
        if (!await recordPrompt.isVisible({ timeout: 2000 }).catch(() => false)) {
          await voiceRecorderTab.click({ force: true });
        }
      }
      
      const recordPrompt = page.locator('h3:has-text("Ready to record")');
      await expect(recordPrompt).toBeVisible({ timeout: 10000 });

      // Start recording
      const startBtn = page.locator('button[title="Start recording"]');
      await expect(startBtn).toBeVisible();
      await startBtn.click({ force: true });

      // Verify active recording prompt appears
      const activePrompt = page.locator('h3:has-text("Recording...")');
      await expect(activePrompt).toBeVisible();

      // Let it record for 3 seconds (fake device streams mock tone)
      await page.waitForTimeout(3000);

      // Click "Stop recording"
      const stopBtn = page.locator('button[title="Stop recording"]');
      await expect(stopBtn).toBeVisible();
      await stopBtn.click();

      // Verify review state
      const reviewPrompt = page.locator('h3:has-text("Review your recording")');
      await expect(reviewPrompt).toBeVisible();

      // Verify native audio preview element is rendered
      const audioPreview = page.locator('audio');
      await expect(audioPreview).toBeVisible();

      // Fill in a custom name
      const nameInput = page.locator('input[placeholder="Recording Name (e.g. Recording 1)"]');
      await expect(nameInput).toBeVisible();
      const customName = `E2E Practice - ${Date.now()}`;
      await nameInput.fill(customName);

      // Click "Save Recording" to trigger Supabase Upload and Insert
      const saveBtn = page.locator('button:has-text("Save Recording")');
      await expect(saveBtn).toBeVisible();
      await saveBtn.click();

      // Verify that the take is listed in "My Saved Takes"
      const savedTake = page.locator(`h4:has-text("${customName}")`);
      await expect(savedTake).toBeVisible({ timeout: 10000 });

      // Close the drawer to verify the Practice availability indicator updates without a reload
      await page.locator('button[aria-label="Close"]').click(); // Better to rely on close buttons
      const practiceDot = page.getByTestId(isMobile ? 'song-action-practice-dot' : 'song-header-practice-dot');
      await expect(practiceDot).toBeVisible({ timeout: 10000 });

      // Re-open drawer and return to Record tab if Listen tab is active by default
      await openRecordingsDrawer(page);
      if (await voiceRecorderTab.isVisible({ timeout: 5000 }).catch(() => false)) {
        await voiceRecorderTab.click({ force: true });
      }
      await expect(savedTake).toBeVisible({ timeout: 5000 });

      // Play back the saved take for 2 seconds
      const cardRow = page.locator('div.group', { has: savedTake }).first();
      const playBtn = cardRow.locator('button[title="Play"]');
      await expect(playBtn).toBeVisible();
      await playBtn.click();

      // Close the drawer while playing: the bottom mini-player stays visible on desktop and mobile
      await page.locator('button[aria-label="Close"]').click();
      await expect(page.locator('[data-testid="bottom-mini-player"]')).toBeVisible({ timeout: 5000 });

      // Re-open drawer and return to Record tab if Listen tab is active by default
      await openRecordingsDrawer(page);
      if (await voiceRecorderTab.isVisible({ timeout: 5000 }).catch(() => false)) {
        await voiceRecorderTab.click({ force: true });
      }
      await expect(savedTake).toBeVisible({ timeout: 5000 });

      // Verify playback started (Pause icon visible) and let it play for 2 seconds
      await expect(cardRow.locator('svg.lucide-pause')).toBeVisible({ timeout: 5000 });
      await page.waitForTimeout(2000);

      // Verify no playback error toast appeared
      await expect(page.locator('text="Failed to play recording audio"')).toHaveCount(0);
      await expect(page.locator('text="Audio URL is not available"')).toHaveCount(0);

      // Verify and click the download button
      const downloadBtn = await recordingAction(page, cardRow, 'Download recording');
      await expect(downloadBtn).toBeVisible();
      const downloadPromise = page.waitForEvent('download');
      await downloadBtn.click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toContain('.webm');

      // Clean up/Delete the created take to keep database clean
      const deleteBtn = await recordingAction(page, cardRow, 'Delete recording');
      await expect(deleteBtn).toBeVisible();
      await deleteBtn.click();
      await page.getByRole('button', { name: 'Yes, delete' }).click();

      // Verify the take disappears
      await expect(savedTake).toHaveCount(0, { timeout: 10000 });
    });

    
    test('Can explicitly upload a file from disk and play it back', { tag: '@scenario:song-uploading-audio-file-recording' }, async ({ page }) => {
      await page.goto(songUrl);
      await page.waitForLoadState('networkidle');

      // 1. Open the Rehearsal Drawer
      await openRecordingsDrawer(page);

      // Verify rehearsal drawer slides up and is ready
      const drawerTitle = page.getByTestId('practice-drawer');
      await expect(drawerTitle).toBeVisible({ timeout: 8000 });
      await page.waitForTimeout(500);

      // Switch to Record tab if tabs exist (Listen is active by default in Issue 187)
      const voiceRecorderTab = page.locator('[data-testid="practice-tab-record"]').first();
      if (await voiceRecorderTab.isVisible({ timeout: 5000 }).catch(() => false)) {
        await voiceRecorderTab.click({ force: true });
        const recordPrompt = page.locator('h3:has-text("Ready to record")');
        if (!await recordPrompt.isVisible({ timeout: 2000 }).catch(() => false)) {
          await voiceRecorderTab.click({ force: true });
        }
      }

      const recordPrompt = page.locator('h3:has-text("Ready to record")');
      await expect(recordPrompt).toBeVisible({ timeout: 10000 });

      // 2. Switch to the "Upload File" tab
      const uploadTab = page.getByRole('button', { name: 'Upload File' });
      await expect(uploadTab).toBeVisible();
      await uploadTab.click({ force: true });

      // 4. Select the file
      const fileChooserPromise = page.waitForEvent('filechooser');
      await page.locator('text=Click to select an audio file').click();
      const fileChooser = await fileChooserPromise;
      await fileChooser.setFiles('e2e/fixtures/dummy-audio.wav');

      // 5. Verify the file is loaded into the preview and Save
      const nameInput = page.locator('input[placeholder="Recording Name (e.g. Recording 1)"]');
      await expect(nameInput).toBeVisible();
      await expect(nameInput).toHaveValue(/dummy-audio/i);
      
      const customName = 'E2E Uploaded File - ' + Date.now();
      await nameInput.fill(customName);

      // 6. Click Save
      const saveBtn = page.locator('button:has-text("Save Recording")');
      await expect(saveBtn).toBeVisible();
      await saveBtn.click();

      // 7. Wait for the upload to complete and the new item to appear in the list
      await expect(saveBtn).toBeHidden({ timeout: 10000 });
      const savedTake = page.locator(`h4:has-text("${customName}")`);
      await expect(savedTake).toBeVisible({ timeout: 10000 });

      // Play back the uploaded take for 2 seconds
      const container = savedTake.locator('xpath=ancestor::div[contains(@class, "group")][1]');
      const playBtn = container.locator('button[title="Play"]');
      await expect(playBtn).toBeVisible();
      await playBtn.click();

      // Verify playback started (Pause icon visible) and let it play for 2 seconds
      await expect(container.locator('svg.lucide-pause')).toBeVisible({ timeout: 5000 });
      await page.waitForTimeout(2000);

      // Verify no playback error toast appeared
      await expect(page.locator('text="Failed to play recording audio"')).toHaveCount(0);
      await expect(page.locator('text="Audio URL is not available"')).toHaveCount(0);

      // Verify and click the download button
      const downloadBtn = await recordingAction(page, container, 'Download recording');
      await expect(downloadBtn).toBeVisible();
      const downloadPromise = page.waitForEvent('download');
      await downloadBtn.click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toContain('.wav');

      // 8. Delete it to clean up
      const deleteBtn = await recordingAction(page, container, 'Delete recording');
      await deleteBtn.click();
      await page.getByRole('button', { name: 'Yes, delete' }).click();

      // Wait for deletion
      await expect(savedTake).toHaveCount(0, { timeout: 10000 });
    });

    test('Automatically stops recording at 3 minutes', { tag: '@scenario:song-recording-limits' }, async ({ page }) => {
      await page.goto(songUrl);

      // Open drawer
      await openRecordingsDrawer(page);

      // Switch to Record tab if tabs exist (Listen is active by default in Issue 187)
      const voiceRecorderTab = page.locator('[data-testid="practice-tab-record"]').first();
      if (await voiceRecorderTab.isVisible({ timeout: 5000 }).catch(() => false)) {
        await voiceRecorderTab.click({ force: true });
        const recordPrompt = page.locator('h3:has-text("Ready to record")');
        if (!await recordPrompt.isVisible({ timeout: 2000 }).catch(() => false)) {
          await voiceRecorderTab.click({ force: true });
        }
      }

      const recordPrompt = page.locator('h3:has-text("Ready to record")');
      await expect(recordPrompt).toBeVisible({ timeout: 10000 });

      // Set fast timer flag in browser context
      await page.evaluate(() => {
        (window as unknown as { __E2E_FAST_TIMER__: boolean }).__E2E_FAST_TIMER__ = true;
      });

      // Start recording
      const startBtn = page.locator('button[title="Start recording"]');
      await expect(startBtn).toBeVisible();
      await startBtn.click();

      // Wait for the fast timer to finish (1.8s minimum, wait 3000ms to be safe)
      await page.waitForTimeout(3000);

      // Verify that it automatically stops and shows the review UI
      const reviewPrompt = page.locator('h3:has-text("Review your recording")');
      await expect(reviewPrompt).toBeVisible({ timeout: 10000 });

      // Verify that the duration shows 03:00
      const durationDisplay = page.locator('text=03:00');
      await expect(durationDisplay).toBeVisible({ timeout: 10000 });
    });

    test('Blocks saving when recording exceeds 10MB', { tag: '@scenario:song-recording-limits' }, async ({ page }) => {
      await page.goto(songUrl);

      // Open drawer
      await openRecordingsDrawer(page);

      // Switch to Record tab if tabs exist (Listen is active by default in Issue 187)
      const voiceRecorderTab = page.locator('[data-testid="practice-tab-record"]').first();
      if (await voiceRecorderTab.isVisible({ timeout: 5000 }).catch(() => false)) {
        await voiceRecorderTab.click({ force: true });
        const recordPrompt = page.locator('h3:has-text("Ready to record")');
        if (!await recordPrompt.isVisible({ timeout: 2000 }).catch(() => false)) {
          await voiceRecorderTab.click({ force: true });
        }
      }

      const recordPrompt = page.locator('h3:has-text("Ready to record")');
      await expect(recordPrompt).toBeVisible({ timeout: 10000 });

      // Start recording
      const startBtn = page.locator('button[title="Start recording"]');
      await expect(startBtn).toBeVisible();
      await startBtn.click({ force: true });

      // Verify recording started
      const activePrompt = page.locator('h3:has-text("Recording...")');
      await expect(activePrompt).toBeVisible({ timeout: 5000 });

      // Let it record briefly
      await page.waitForTimeout(1000);

      // Override Blob size in the browser context before stopping
      await page.evaluate(() => {
        const OriginalBlob = window.Blob;
        // Mock Blob to return a custom size larger than 10MB
        // @ts-expect-error - overriding window.Blob for testing
        window.Blob = class MockBlob extends OriginalBlob {
          get size() {
            return 11 * 1024 * 1024; // 11 MB
          }
        };
      });

      // Stop recording to trigger Blob creation with our mocked Blob class
      const stopBtn = page.locator('button[title="Stop recording"]');
      await expect(stopBtn).toBeVisible({ timeout: 10000 });
      await stopBtn.click();

      // Verify review UI is visible
      await expect(page.locator('h3:has-text("Review your recording")')).toBeVisible({ timeout: 10000 });

      // Try to save the rehearsal
      const saveBtn = page.locator('button:has-text("Save Recording")');
      await expect(saveBtn).toBeVisible({ timeout: 10000 });
      await saveBtn.click();

      // Verify client-side error message is displayed
      const errorMsg = page.locator('text=File size exceeds the 10 MB limit.');
      await expect(errorMsg).toBeVisible({ timeout: 10000 });
    });
    test('Playback continues when drawer toggles', async ({ page }) => {
      await page.goto(songUrl);

      // Open drawer
      await openRecordingsDrawer(page);

      // Switch to Record tab if tabs exist (Listen is active by default in Issue 187)
      const voiceRecorderTab = page.locator('[data-testid="practice-tab-record"]').first();
      if (await voiceRecorderTab.isVisible({ timeout: 5000 }).catch(() => false)) {
        await voiceRecorderTab.click({ force: true });
        const recordPrompt = page.locator('h3:has-text("Ready to record")');
        if (!await recordPrompt.isVisible({ timeout: 2000 }).catch(() => false)) {
          await voiceRecorderTab.click({ force: true });
        }
      }

      const uploadTab = page.getByRole('button', { name: 'Upload File' });
      await expect(uploadTab).toBeVisible();
      await uploadTab.click({ force: true });

      const fileChooserPromise = page.waitForEvent('filechooser');
      await page.locator('text=Click to select an audio file').click();
      const fileChooser = await fileChooserPromise;
      await fileChooser.setFiles('e2e/fixtures/dummy-audio.wav');
      
      const customName = `E2E Continuity Test - ${Date.now()}`;
      const nameInput = page.locator('input[placeholder="Recording Name (e.g. Recording 1)"]');
      await nameInput.fill(customName);

      const saveBtn = page.locator('button:has-text("Save Recording")');
      await saveBtn.click();

      const savedTake = page.locator(`h4:has-text("${customName}")`);
      await expect(savedTake).toBeVisible({ timeout: 10000 });

      // Play back the uploaded take
      const container = savedTake.locator('xpath=ancestor::div[contains(@class, "group")][1]');
      const playBtn = container.locator('button[title="Play"]');
      await playBtn.click();

      // Wait for playback to start
      await expect(container.locator('svg.lucide-pause')).toBeVisible({ timeout: 5000 });
      await page.waitForTimeout(1000);

      // Close the drawer
      const closeBtn = page.locator('button[aria-label="Close Rehearsal Drawer"], [data-testid="close-drawer-btn"]');
      if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click();
      } else {
        await page.mouse.click(10, 10); // click outside to close
      }

      await page.waitForTimeout(500);

      // Mini player should be visible
      const miniPlayer = page.locator('[data-testid="bottom-mini-player"]');
      await expect(miniPlayer).toBeVisible({ timeout: 5000 });

      // Click mini player to reopen drawer
      await miniPlayer.click();
      await page.waitForTimeout(500);

      // Check if the pause button is still showing (still playing)
      await expect(container.locator('svg.lucide-pause')).toBeVisible({ timeout: 5000 });
      
      // Clean up
      const deleteBtn = await recordingAction(page, container, 'Delete recording');
      await deleteBtn.click();
      await page.getByRole('button', { name: 'Yes, delete' }).click();
      await expect(savedTake).toHaveCount(0, { timeout: 10000 });
    });
  });
});
