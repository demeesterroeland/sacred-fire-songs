import { expect, type Page } from '@playwright/test';

/**
 * Opens the first song on /songs and waits until it is listed on
 * /library/recently-viewed. The song page records the view with a server
 * action once the user is known (app/songs/[id]/page.tsx); leaving the page
 * before that cancels it. So stay on the song until the lyrics show and the
 * network is idle, and open it again if the history still lacks it. On a
 * freshly reset database (CI, #797) the history is otherwise empty.
 * Returns the song title.
 */
export async function viewFirstSong(page: Page): Promise<string> {
  await page.goto('/songs');
  const first = page.getByTestId('song-row').first();
  const title = (await first.locator('h3').innerText()).trim();
  await first.getByRole('link').click();
  await expect(page).toHaveURL(/\/songs\/[0-9a-f-]+/);
  const songUrl = page.url();
  await expect(async () => {
    if (page.url() !== songUrl) await page.goto(songUrl);
    await expect(page.getByTestId('lyric-line').first()).toBeVisible({ timeout: 10_000 });
    await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => undefined);
    await page.goto('/library/recently-viewed');
    await expect(
      page.getByTestId('song-rows').getByTestId('song-row').filter({ hasText: title }).first(),
    ).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 25_000 });
  return title;
}
