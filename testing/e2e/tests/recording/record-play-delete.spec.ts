import fs from 'node:fs/promises';
import { test, expect, type Locator, type Page } from '@playwright/test';
import { ROLES } from '../../fixtures/roles';
import { openPracticeRecordTab } from '../../fixtures/songActions';
import { playingTakes, silentWav, trackTakeAudio } from '../../fixtures/takeAudio';

/**
 * Story 4.6.1, #898: the recording journeys that also run against a deployed site, where the runner reaches only the
 * website. Browser only: no database code here (testing/contracts/vitest/ci/e2eSmokeWithoutDatabase.test.ts). The
 * versions that check the stored rows are in recording.spec.ts.
 *
 * The site has data of its own, so each test gives its take a unique name and removes that take only. It records as the
 * musician on the last song of the list: away from the member's takes that other specs count, and from the first song,
 * whose takes recording.spec.ts moves aside while it runs.
 */
test.use({
  storageState: ROLES.musician.storage,
  launchOptions: {
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
  },
});

/** The take that the running test saves, until the test has deleted it. */
let leftover: { song: string; name: string } | undefined;

const takeName = (page: Page) => page.getByRole('textbox', { name: 'Recording Name (e.g. Recording 1)' });
const takeHeading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true });
const takeRow = (page: Page, name: string) =>
  takeHeading(page, name).locator('xpath=ancestor::div[contains(@class, "group")][1]');
const closeDrawer = (page: Page) =>
  page.getByTestId('practice-drawer').getByRole('button', { name: 'Close', exact: true }).click();

// Owner actions sit in the row's "More actions" bottom sheet; the sheet renders in a portal.
async function recordingAction(page: Page, row: Locator, name: string) {
  await row.locator('button[aria-label="More actions"]').click();
  return page.getByRole('dialog').getByRole('button', { name, exact: true });
}

async function deleteTake(page: Page, name: string) {
  await (await recordingAction(page, takeRow(page, name), 'Delete recording')).click();
  await page.getByRole('button', { name: 'Yes, delete' }).click();
  // The dialog stays until the server has answered, and hides the list from role locators meanwhile: without this wait
  // the next check passes at once and the page can close halfway the delete.
  await expect(page.getByTestId('delete-confirmation')).toHaveCount(0, { timeout: 15_000 });
  // After a refused delete the row is still there.
  await expect(takeHeading(page, name)).toHaveCount(0);
  leftover = undefined;
}

async function lastSongPath(page: Page): Promise<string> {
  await page.goto('/songs');
  const rows = page.getByTestId('song-list').getByTestId('song-row');
  await expect(rows.first()).toBeVisible();
  const href = await rows.last().locator('> a').getAttribute('href');
  expect(href, 'the last song row links to its song').toMatch(/^\/songs\/[^/]+$/);
  return href!;
}

/** Save the take in review under a name of its own. The digits keep testing/e2e/global-teardown.ts able to find it. */
async function saveTake(page: Page, song: string): Promise<string> {
  const name = `E2E Practice - ${Date.now()}${Math.floor(Math.random() * 1_000_000)}`;
  await takeName(page).fill(name);
  leftover = { song, name };
  await page.getByRole('button', { name: 'Save Recording' }).click();
  await expect(takeRow(page, name)).toBeVisible({ timeout: 15_000 });
  return name;
}

// After a failure the take may still be there: remove it through the website, and nothing else.
test.afterEach(async ({ page }) => {
  if (!leftover) return;
  const { song, name } = leftover;
  leftover = undefined;
  await page.goto(song);
  await openPracticeRecordTab(page);
  const saved = await takeHeading(page, name)
    .waitFor({ timeout: 15_000 })
    .then(
      () => true,
      () => false,
    );
  if (saved) await deleteTake(page, name);
  else console.warn(`[record-play-delete] No take "${name}" to remove on ${song}: not saved, or the list did not load.`);
});

// Full record, save, play and delete flows: slower than the default timeout on a phone.
test.beforeEach(() => {
  test.slow();
});

test('records a take, then plays, downloads and deletes it @smoke', async ({ page, isMobile }) => {
  await trackTakeAudio(page);
  const song = await lastSongPath(page);
  await page.goto(song);
  await openPracticeRecordTab(page);

  // The recorder counts in 3-2-1 first.
  await page.getByRole('button', { name: 'Start recording' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Recording...' })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText('00:02', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Stop recording' }).click();
  // The recorder fills in the default name just after the field appears (#891).
  await expect(takeName(page)).toHaveValue(/^Recording - /);
  const name = await saveTake(page, song);
  const row = takeRow(page, name);

  // The Practice button shows the availability dot without a reload.
  await closeDrawer(page);
  await expect(page.getByTestId(isMobile ? 'song-action-practice-dot' : 'song-header-practice-dot')).toBeVisible();
  await openPracticeRecordTab(page);

  await row.locator('button[title="Play"]').click();
  await expect.poll(async () => (await playingTakes(page))[0]?.position ?? 0).toBeGreaterThan(0.2);

  const downloading = page.waitForEvent('download');
  await (await recordingAction(page, row, 'Download recording')).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/\.webm$/);
  expect((await fs.stat(await download.path())).size, 'bytes in the downloaded take').toBeGreaterThan(0);

  await deleteTake(page, name);
});

test('a take keeps playing while the drawer is closed and reopened @smoke', async ({ page }) => {
  await trackTakeAudio(page);
  const song = await lastSongPath(page);
  await page.goto(song);
  await openPracticeRecordTab(page);

  await page.getByRole('button', { name: 'Upload File' }).click();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: /Click to select an audio file/ }).click();
  // A minute of silence: still playing after the steps below.
  await (await chooser).setFiles({ name: 'silence.wav', mimeType: 'audio/wav', buffer: silentWav(60) });
  await expect(takeName(page)).toHaveValue('silence');
  const name = await saveTake(page, song);
  const row = takeRow(page, name);

  await row.locator('button[title="Play"]').click();
  await expect.poll(async () => (await playingTakes(page))[0]?.position ?? 0).toBeGreaterThan(0.2);
  const [before] = await playingTakes(page);

  await closeDrawer(page);
  await expect(page.getByTestId('practice-drawer')).toBeHidden();
  await expect(page.getByTestId('bottom-mini-player')).toBeVisible();
  await page.getByTestId('mini-expand-btn').click();
  await expect(page.getByTestId('practice-drawer')).toBeVisible();

  await expect(row.locator('svg.lucide-pause')).toBeVisible();
  // The same audio element, further on: not started again.
  await expect
    .poll(async () => (await playingTakes(page)).find((take) => take.index === before.index)?.position ?? 0)
    .toBeGreaterThan(before.position);

  await deleteTake(page, name);
});
