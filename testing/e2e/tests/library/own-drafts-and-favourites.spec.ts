import { test, expect } from '@playwright/test';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import { createClient } from '@supabase/supabase-js';
import { listedSongIds } from '../../fixtures/songList';
import { ROLES, passwordFor } from '../../fixtures/roles';
import { prepareEnglishReader } from '../../fixtures/versionedSong';

/**
 * UX v2 (#375): an admin reads every row, yet counts and lists only their own drafts and favourites.
 * Read-only on seeded data.
 * Gherkin: testing/bdd/features/library/own-drafts-and-favourites.feature (@e2e).
 */
const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

test.beforeEach(({ page }) => prepareEnglishReader(page));

test.describe('admin', () => {
  test.use({ storageState: ROLES.admin.storage });

  test('13: the Drafts count counts only the admin\'s own drafts', { tag: '@scenario:validation-2-my-drafts-counts-only-my' }, async ({ page }) => {
    const client = localClient({ connectionString: DATABASE_URL });
    await client.connect();
    const own = Number(
      (
        await client.query(
          `SELECT count(*) AS n FROM public.compositions c JOIN public.profiles p ON p.id = c.owner_id
            WHERE p.email = $1 AND c.is_public = false`,
          [ROLES.admin.email],
        )
      ).rows[0].n,
    );
    await client.end();
    // Validation 4: the My Drafts smart playlist is gone; the Home library summary keeps the Drafts count.
    await page.goto('/library/smart');
    await expect(page.getByTestId('smart-playlists')).toBeVisible();
    await expect(page.getByRole('link', { name: /My Drafts/ })).toHaveCount(0);
    await page.goto('/');
    const drafts = page.locator('main a[href*="status=draft"]').first();
    await expect(drafts).toBeVisible();
    await expect(drafts).toContainText(String(own));
  });

  test('11 (review): with every member\'s My Favorites readable, the admin\'s favourites list matches the card and the hearts', { tag: '@scenario:validation-2-admin-sees-their-own-favourites' }, async ({ page }) => {
    // Given: the admin can read the My Favorites lists of several members.
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: ROLES.admin.email, password: passwordFor('admin') });
    if (signInError) throw signInError;
    const { data: readable, error } = await supabase.from('playlists').select('owner_id').eq('title', 'My Favorites');
    if (error) throw error;
    expect(new Set((readable ?? []).map((p) => p.owner_id)).size).toBeGreaterThanOrEqual(3);

    const client = localClient({ connectionString: DATABASE_URL });
    await client.connect();
    const favourites = async (mine: boolean) =>
      (
        await client.query<{ id: string }>(
          `SELECT DISTINCT v.composition_id AS id FROM public.playlist_items i
             JOIN public.playlists s ON s.id = i.playlist_id
             JOIN public.song_versions v ON v.id = i.song_version_id
             JOIN public.profiles p ON p.id = s.owner_id
            WHERE s.title = 'My Favorites' AND (p.email = $1) = $2`,
          [ROLES.admin.email, mine],
        )
      ).rows.map((r) => r.id).sort();
    const own = await favourites(true);
    const ofOthersOnly = (await favourites(false)).filter((id) => !own.includes(id));
    await client.end(); // read-only: nothing is written
    const seedNeeds = 'seed needs 1 to 15 own favourites for the admin (fewer than one page)';
    expect(own.length, seedNeeds).toBeGreaterThan(0);
    expect(own.length, seedNeeds).toBeLessThanOrEqual(15);
    expect(ofOthersOnly.length, 'seed needs favourites of other members that the admin does not have').toBeGreaterThan(0);

    // Counts: the Home summary and the Library card.
    await page.goto('/');
    await expect(page.locator('[data-testid="library-stat"][data-key="favorites"] p').first()).toHaveText(String(own.length));
    await page.goto('/library/smart');
    await expect(page.getByRole('link', { name: /Your Favorites/ })).toContainText(own.length === 1 ? '1 song' : `${own.length} songs`);
    // Follow the card's own address (a click on a card can land on a title preview inside it when the page is busy).
    const favHref = await page.getByRole('link', { name: /Your Favorites/ }).getAttribute('href');
    expect(favHref).toContain('favorites=true');

    // The list: exactly the admin's own favourites, each with a filled heart.
    const filled = page.getByTestId('song-row').getByRole('button', { name: 'Remove from favorites' });
    await page.goto(favHref!);
    await expect(page.getByTestId('song-row')).toHaveCount(own.length);
    expect((await listedSongIds(page)).sort()).toEqual(own);
    await expect(filled).toHaveCount(own.length);

    // The hearts in the whole list: filled for the admin's own favourites only, not for those of other members.
    await page.goto('/songs');
    await expect(filled).toHaveCount(own.length);
    const hearted = await page
      .getByTestId('song-row')
      .filter({ has: page.getByRole('button', { name: 'Remove from favorites' }) })
      .locator(':scope > a')
      .evaluateAll((links) => links.map((a) => (a.getAttribute('href') ?? '').replace('/songs/', '')));
    expect(hearted.sort()).toEqual(own);
    for (const id of ofOthersOnly.slice(0, 3)) {
      const row = page.getByTestId('song-row').filter({ has: page.locator(`a[href="/songs/${id}"]`) });
      // A private song of another member is in the admin's list too, so the row is always there.
      await expect(row.getByRole('button', { name: 'Add to favorites' })).toHaveAttribute('aria-pressed', 'false');
    }
  });

  test('4 (review): the Drafts link opens exactly the drafts it counts', { tag: '@scenario:validation-2-my-drafts-opens-drafts-counts' }, async ({ page }) => {
    const client = localClient({ connectionString: DATABASE_URL });
    await client.connect();
    const own = Number(
      (
        await client.query(
          `SELECT count(*) AS n FROM public.compositions c JOIN public.profiles p ON p.id = c.owner_id
            WHERE p.email = $1 AND c.is_public = false`,
          [ROLES.admin.email],
        )
      ).rows[0].n,
    );
    await client.end();
    const seedNeeds = 'seed needs 1 to 15 own drafts for the admin (fewer than one page)';
    expect(own, seedNeeds).toBeGreaterThan(0);
    expect(own, seedNeeds).toBeLessThanOrEqual(15);
    await page.goto('/');
    const draftsHref = await page.locator('main a[href*="status=draft"]').first().getAttribute('href');
    expect(draftsHref).toContain('mine=true');
    expect(draftsHref).toContain('status=draft');
    await page.goto(draftsHref!);
    await expect(page.getByTestId('song-row')).toHaveCount(own);
  });
});
