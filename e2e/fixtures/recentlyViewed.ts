import { expect, type Page } from '@playwright/test';

/**
 * Opens the first song on /songs and waits until it is listed on
 * /library/recently-viewed. The song page records the view with a server
 * action after the user is known (app/songs/[id]/page.tsx), so leaving the
 * page at once can race it; on a freshly reset database (CI, #797) the
 * history is otherwise empty. Returns the song title.
 */
export async function viewFirstSong(page: Page): Promise<string> {
  await page.goto('/songs');
  const first = page.getByTestId('song-row').first();
  const title = (await first.locator('h3').innerText()).trim();
  await first.getByRole('link').click();
  await expect(page).toHaveURL(/\/songs\/[0-9a-f-]+/);
  await expect(async () => {
    await page.goto('/library/recently-viewed');
    await expect(
      page.getByTestId('song-rows').getByTestId('song-row').filter({ hasText: title }).first(),
    ).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
  return title;
}
