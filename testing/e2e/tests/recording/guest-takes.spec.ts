import { test, expect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import { localClient } from '../../../../scripts/db/lib/localDatabase.mjs';
import { ROLES, passwordFor } from '../../fixtures/roles';
import { clickPractice } from '../../fixtures/songActions';
import { PUBLISH_CONSENT_FIXTURE_IDS as IDS } from '../../fixtures/ids';

/**
 * Story 6.1.21 / G4.8 (#405), UXD-2: guests hear public takes (with the singer consent) on the
 * Listen tab, read only. Gherkin: testing/bdd/features/library/publish-consent.feature (@e2e).
 *
 * The member owns a public song with one public take; its audio is uploaded through the Storage
 * API into the member's own folder and removed again afterwards. Fixed ids; testing/e2e/global-teardown.ts
 * removes the rows.
 */
test.use({ storageState: { cookies: [], origins: [] }, viewport: { width: 390, height: 844 } });
test.describe.configure({ timeout: 90_000, mode: 'serial' });

const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';
const SONG_TITLE = 'E2E Guest Takes Song';
const EMPTY_SONG_TITLE = 'E2E Guest Empty Song';
const TAKE = 'E2E Guest Take';

let storageKey = '';
const supabase = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
    { auth: { persistSession: false } }
  );

test.beforeAll(async ({}, testInfo) => {
  if (!/mobile/.test(testInfo.project.name)) return;
  // The audio file goes into the member's own folder through the Storage API.
  const api = supabase();
  const { data, error } = await api.auth.signInWithPassword({ email: ROLES.member.email, password: passwordFor('member') });
  if (error || !data.user) throw new Error(`Member sign-in failed: ${error?.message}`);
  const member = data.user.id;
  storageKey = `${member}/e2e-guest-takes-${IDS.guestTake}.wav`;
  const upload = await api.storage
    .from('rehearsals')
    .upload(storageKey, fs.readFileSync('testing/e2e/fixtures/dummy-audio.wav'), { contentType: 'audio/wav', upsert: true });
  if (upload.error) throw new Error(`Upload failed: ${upload.error.message}`);

  const client = localClient({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    const song = async (id: string, version: string, title: string) => {
      await client.query(
        `INSERT INTO public.compositions (id, title, original_author, owner_id, is_public)
         VALUES ($1, $2, 'E2E Author', $3, true)
         ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, owner_id = EXCLUDED.owner_id, is_public = true`,
        [id, title, member]
      );
      await client.query(
        `INSERT INTO public.song_versions (id, composition_id, version_name, content_chordpro, contributor_id)
         VALUES ($1, $2, 'E2E Version', '{title: E2E}', $3)
         ON CONFLICT (id) DO UPDATE SET contributor_id = EXCLUDED.contributor_id`,
        [version, id, member]
      );
    };
    await song(IDS.guestSong, IDS.guestVersion, SONG_TITLE);
    await song(IDS.emptySong, IDS.emptyVersion, EMPTY_SONG_TITLE);
    await client.query(
      `INSERT INTO public.user_recordings
         (id, user_id, song_version_id, recording_name, storage_path, duration_seconds, is_public, singer_consent_confirmed)
       VALUES ($1, $2, $3, $4, $5, 2, true, true)
       ON CONFLICT (id) DO UPDATE SET is_public = true, singer_consent_confirmed = true, storage_path = EXCLUDED.storage_path`,
      [IDS.guestTake, member, IDS.guestVersion, TAKE, storageKey]
    );
  } finally {
    await client.end();
  }
});

test.afterAll(async ({}, testInfo) => {
  if (!/mobile/.test(testInfo.project.name) || !storageKey) return;
  const api = supabase();
  const { error } = await api.auth.signInWithPassword({ email: ROLES.member.email, password: passwordFor('member') });
  if (!error) await api.storage.from('rehearsals').remove([storageKey]);
});

test.beforeEach(async ({}, testInfo) => {
  test.skip(!/mobile/.test(testInfo.project.name), 'phone project only');
});

test('a guest sees a public take on the Listen tab, read only, and can play it', { tag: ['@scenario:6.1.21-guests-hear-public-takes-listen', '@scenario:song-guest-cannot-record'] }, async ({ page }) => {
  await page.goto(`/songs/${IDS.guestSong}`);
  await clickPractice(page);
  await expect(page.getByTestId('practice-drawer')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('practice-tab-listen')).toHaveAttribute('aria-selected', 'true');

  const list = page.getByTestId('guest-public-takes');
  await expect(list).toBeVisible();
  const row = list.locator('[data-recording-id]', { hasText: TAKE });
  await expect(row).toHaveCount(1, { timeout: 15_000 });
  // Read only: no actions, no drag handle.
  await expect(row.locator('button[aria-label="More actions"]')).toHaveCount(0);
  await expect(row.locator('[aria-label*="rag"]')).toHaveCount(0);

  const play = row.locator('button[title="Play"]');
  await expect(play).toBeEnabled({ timeout: 15_000 });
  await play.click();
  await expect(page.getByTestId('bottom-mini-player')).toBeVisible({ timeout: 10_000 });
  await expect(row.locator('button[title="Pause"]')).toBeVisible({ timeout: 10_000 });

  // The Record tab stays behind the sign-in gate.
  await page.getByTestId('practice-tab-record').click({ force: true });
  const gate = page.locator('[data-testid="guest-gate"][data-feature="recorder"]').first();
  await expect(gate).toBeVisible();
  await expect(gate).toContainText('Sign in to record');
});

test('a take made private while the page is open does not play and leaves the list', { tag: '@scenario:4.6.11-guest-play-after-private' }, async ({ page }) => {
  const setPublic = async (isPublic: boolean) => {
    const client = localClient({ connectionString: DATABASE_URL });
    await client.connect();
    try {
      await client.query('UPDATE public.user_recordings SET is_public = $2, singer_consent_confirmed = true WHERE id = $1', [IDS.guestTake, isPublic]);
    } finally {
      await client.end();
    }
  };

  await page.goto(`/songs/${IDS.guestSong}`);
  await clickPractice(page);
  const row = page.getByTestId('guest-public-takes').locator('[data-recording-id]', { hasText: TAKE });
  const play = row.locator('button[title="Play"]');
  await expect(play).toBeEnabled({ timeout: 15_000 });

  await setPublic(false);
  try {
    await play.click();
    await expect(page.getByText('This recording is no longer available.')).toBeVisible({ timeout: 10_000 });
    await expect(row).toHaveCount(0);
    await expect(page.getByTestId('bottom-mini-player')).toBeHidden();
  } finally {
    await setPublic(true);
  }
});

test('a song without public takes shows an empty state to a guest', { tag: '@scenario:6.1.21-guests-hear-public-takes-listen' }, async ({ page }) => {
  await page.goto(`/songs/${IDS.emptySong}`);
  await clickPractice(page);
  await expect(page.getByTestId('practice-drawer')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('guest-public-takes-empty')).toHaveText('No public recordings of this song yet.', { timeout: 15_000 });
});

test('a take link opens a guest on Listen with that take highlighted, in view and playable', { tag: '@scenario:6.1.21-take-link-opens-guest-take' }, async ({ page }) => {
  await page.goto(`/songs/${IDS.guestSong}?recording=${IDS.guestTake}`);
  await expect(page.getByTestId('practice-drawer')).toBeVisible({ timeout: 15_000 });
  // Listen, not the Record gate.
  await expect(page.getByTestId('practice-tab-listen')).toHaveAttribute('aria-selected', 'true');
  const row = page.getByTestId('guest-public-takes').locator('[data-recording-id]', { hasText: TAKE });
  await expect(row).toHaveAttribute('aria-current', 'true', { timeout: 15_000 });
  await expect(row).toBeInViewport({ timeout: 10_000 });

  const play = row.locator('button[title="Play"]');
  await expect(play).toBeEnabled({ timeout: 15_000 });
  await play.click();
  await expect(row.locator('button[title="Pause"]')).toBeVisible({ timeout: 10_000 });
});

test('a link to a take that is not there keeps the sign-in prompt of the Record tab', async ({ page }) => {
  await page.goto(`/songs/${IDS.guestSong}?recording=00000000-0000-4000-a000-0000000000bb`);
  await expect(page.getByTestId('practice-drawer')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('guest-gate').first()).toBeVisible({ timeout: 10_000 });
});

test.describe('on a wide screen', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('Practice opens a guest on Listen, not on the Record gate', { tag: '@scenario:6.1.21-practice-wide-screen-opens-guest' }, async ({ page }) => {
    await page.goto(`/songs/${IDS.guestSong}`);
    await clickPractice(page);
    await expect(page.getByTestId('practice-drawer')).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('practice-tab-listen')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('guest-public-takes').locator('[data-recording-id]', { hasText: TAKE })).toHaveCount(1, { timeout: 15_000 });
  });
});
