import { test, expect, type Page } from '@playwright/test';
import { ROLES } from '../../fixtures/roles';
import { withDb, withDbLock } from '../../fixtures/database';

const testPlaylistId = 'aaaaaaaa-0001-4000-a000-000000000001';
const privatePlaylistId = 'aaaaaaaa-0003-4000-a000-000000000003';
const adminPlaylistId = 'aaaaaaaa-0002-4000-a000-000000000002';

test.beforeAll(async () => {
  await withDb(async (client) => {
    // The member's public and private playlist. The seeded songs stay, and an existing description stays: the
    // desktop and mobile projects run at the same time.
    for (const [id, title, description, isPublic] of [
      [testPlaylistId, 'Water Ceremony', 'Songs for water blessings.', true],
      [privatePlaylistId, 'My Healing Practice', 'Personal private healing songs.', false],
    ] as const) {
      await client.query(
        `INSERT INTO public.playlists (id, owner_id, title, description, is_public, created_at)
         VALUES ($1, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', $2, $3, $4, now())
         ON CONFLICT (id) DO UPDATE SET owner_id = EXCLUDED.owner_id, title = EXCLUDED.title, is_public = EXCLUDED.is_public`,
        [id, title, description, isPublic]
      );
    }
  });
});

/** The ids of the songs in the rows of a playlist page. */
async function playlistRowSongIds(page: Page): Promise<string[]> {
  const hrefs = await page
    .locator('[data-testid="song-row"] a[href^="/songs/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  return hrefs.map((href) => href.replace('/songs/', ''));
}

test.describe('Public Playlist Curation (Story 3.4.6)', () => {

  test.describe('Gatekeeper Curation Access', () => {
    test.use({ storageState: ROLES.gatekeeper.storage });

    test('can edit another user\'s public playlist details', { tag: '@scenario:song-gatekeeper-curates-public-playlists-other' }, async ({ page }) => {
      const before = 'Songs for water blessings.';
      const updated = `Updated water blessing songs curated. ${Date.now()}`;
      const setDescription = 'UPDATE public.playlists SET description = $2 WHERE id = $1';
      const description = () =>
        withDb((db) => db.query('SELECT description FROM public.playlists WHERE id = $1', [testPlaylistId])).then(
          (r) => r.rows[0].description
        );

      // Both projects edit the same description: one at a time.
      await withDbLock('e2e-water-ceremony-description', async (db) => {
        await db.query(setDescription, [testPlaylistId, before]);
        try {
          await page.goto(`/library/playlists/${testPlaylistId}`);
          await expect(page.getByRole('heading', { name: 'Water Ceremony' })).toBeVisible();

          await page.getByRole('button', { name: before }).click();
          const textarea = page.locator('textarea[placeholder="Add a description…"]');
          await textarea.fill(updated);
          await textarea.press('Enter');

          await expect.poll(description).toBe(updated);
          await page.reload();
          await expect(page.getByText(updated)).toBeVisible();
        } finally {
          await db.query(setDescription, [testPlaylistId, before]);
        }
      });
    });

    test('can add songs to another user\'s public playlist', { tag: '@scenario:song-gatekeeper-curates-public-playlists-other' }, async ({ page, isMobile }) => {
      // The sheet toggles a song, so each project adds its own seeded song.
      const title = isMobile ? 'Test Key Capo' : 'Test Song';
      const { rows } = await withDb((db) =>
        db.query<{ id: string }>('SELECT id FROM public.compositions WHERE title = $1 AND is_public', [title])
      );
      expect(rows, `one seeded song "${title}"`).toHaveLength(1);
      const songId = rows[0].id;
      const remove = () =>
        withDb((db) =>
          db.query(
            `DELETE FROM public.playlist_items i USING public.song_versions v
              WHERE v.id = i.song_version_id AND i.playlist_id = $1 AND v.composition_id = $2`,
            [testPlaylistId, songId]
          )
        );
      const items = () =>
        withDb((db) =>
          db.query(
            `SELECT i.id FROM public.playlist_items i JOIN public.song_versions v ON v.id = i.song_version_id
              WHERE i.playlist_id = $1 AND v.composition_id = $2`,
            [testPlaylistId, songId]
          )
        ).then((r) => r.rowCount);

      await remove();
      try {
        await page.goto(`/library/playlists/${testPlaylistId}`);
        await page.getByRole('button', { name: 'Add Songs' }).first().click();
        const sheet = page.getByRole('dialog');
        await expect(sheet.getByRole('heading', { name: 'Add Songs' })).toBeVisible();

        await sheet.getByRole('searchbox').fill(title);
        const song = sheet.getByRole('checkbox', { name: title, exact: true });
        await expect(song).not.toBeChecked();
        await song.click();
        await expect(song).toBeChecked();
        await expect.poll(items).toBe(1);

        await sheet.getByRole('button', { name: 'Done' }).click();
        await expect(sheet).toBeHidden();
        await expect(page.locator(`[data-testid="song-row"] a[href="/songs/${songId}"]`)).toBeVisible();
      } finally {
        await remove();
      }
    });

    test('cannot access another user\'s private playlist', { tag: '@scenario:song-gatekeeper-curates-public-playlists-other' }, async ({ page }) => {
      // My Healing Practice is a private playlist owned by member
      await page.goto(`/library/playlists/${privatePlaylistId}`);
      // The playlist's own 404 page, the same as for a playlist that does not exist
      await expect(page.locator('h1').first()).toHaveText('Playlist not found');
    });
  });

  test.describe('Member Access Restrictions', () => {
    test.use({ storageState: ROLES.member.storage });

    test('cannot edit or curate a public playlist they do not own', { tag: '@scenario:song-member-can-view-but-not' }, async ({ page }) => {
      const description = 'Admin public playlist.';
      // A public playlist of the admin with at least one song of our choosing (the seed puts others in it too).
      await withDbLock('e2e-admin-fire-circle', async (db) => {
        await db.query(
          `INSERT INTO public.playlists (id, owner_id, title, description, is_public, created_at)
           VALUES ($1, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Admin Fire Circle', $2, true, now())
           ON CONFLICT (id) DO UPDATE SET owner_id = EXCLUDED.owner_id, title = EXCLUDED.title,
             description = EXCLUDED.description, is_public = EXCLUDED.is_public`,
          [adminPlaylistId, description]
        );
        await db.query(
          `INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index)
           SELECT $1, v.id, 0 FROM public.song_versions v JOIN public.compositions c ON c.id = v.composition_id
            WHERE c.title = 'Test Song' AND c.is_public
              AND NOT EXISTS (SELECT 1 FROM public.playlist_items i WHERE i.playlist_id = $1 AND i.song_version_id = v.id)
            ORDER BY v.created_at LIMIT 1`,
          [adminPlaylistId]
        );
      });
      const { rows } = await withDb((db) =>
        db.query<{ id: string }>(
          `SELECT v.composition_id AS id FROM public.playlist_items i
             JOIN public.song_versions v ON v.id = i.song_version_id
             JOIN public.compositions c ON c.id = v.composition_id
            WHERE i.playlist_id = $1 AND c.is_public`,
          [adminPlaylistId]
        )
      );
      expect(rows.length).toBeGreaterThan(0);

      await page.goto(`/library/playlists/${adminPlaylistId}`);
      await expect(page.getByRole('heading', { name: 'Admin Fire Circle' })).toBeVisible();

      // The songs are listed: exactly those of the playlist.
      await expect.poll(async () => (await playlistRowSongIds(page)).sort()).toEqual(rows.map((r) => r.id).sort());

      // No "Add Songs" button, and the description is plain text that does not open an editor.
      await expect(page.getByRole('button', { name: 'Add Songs' })).toHaveCount(0);
      await expect(page.getByRole('button', { name: description })).toHaveCount(0);
      await page.getByText(description).click();
      await expect(page.getByRole('textbox', { name: 'Add a description…' })).toHaveCount(0);
      await expect(page.locator('textarea')).toHaveCount(0);
    });
  });
});
