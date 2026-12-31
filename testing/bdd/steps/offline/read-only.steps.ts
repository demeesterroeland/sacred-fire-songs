/**
 * Steps of Story 4.3.7 (#363), read-only mode, in testing/bdd/features/offline/offline-library.feature.
 * Rendering uses the real components with a fixed connection state (`OfflineModeProvider forced`) and a locale
 * context built from the real dictionaries. The save actions themselves are proven in Vitest (L3); here every
 * action of the outline must lead to registered entry points that ask the read-only hook. All steps share one global
 * registry, so the texts are specific to this story.
 */
import { Given, Then, When } from '@cucumber/cucumber';
import type { World } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LocaleContext } from '@/context/LocaleContext';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';
import OfflineBadge from '@/components/offline/OfflineBadge';
import OfflineBanner from '@/components/offline/OfflineBanner';
import OfflineMediaNotice, { type OfflineMediaKind } from '@/components/offline/OfflineMediaNotice';
import { WriteLink } from '@/components/offline/WriteLink';
import { DICTIONARIES, LOCALE_LABELS, SUPPORTED_LOCALES, tWithLocale } from '@/lib/i18n';
import { signOutThisDevice } from '@/lib/offline/offlineSignOut';
import { openLibrary, openStoredLibrary, wipeLibrary } from '@/lib/offline/libraryStore';
import { READ_ONLY_HELPERS, WRITE_ENTRY_POINTS } from '@/lib/offline/writeEntryPoints';
import { FULL_BATCH, USER_A } from '../../../support/offlineLibraryFixture';

const ROOT = path.resolve(__dirname, '../../../..');
const source = (file: string) => readFileSync(path.join(ROOT, file), 'utf8');
const dict = DICTIONARIES.en as Record<string, string>;
const HINT = 'Not available offline';

interface ReadOnlyState {
  connection: ConnectionState;
  cookie: string;
  signOutCalls: number;
  warned: boolean;
}
type ReadOnlyWorld = World & { readOnly: ReadOnlyState };
const stateOf = (world: ReadOnlyWorld) => (world.readOnly ??= { connection: 'online', cookie: '', signOutCalls: 0, warned: false });

/** Renders with the connection state and the English dictionary, as the app does around every page. */
function render(connection: ConnectionState | 'shell', element: ReactElement): string {
  const locale = {
    locale: 'en' as const,
    t: (key: string, params?: Record<string, string | number>) => tWithLocale('en', key as never, params),
    setLocaleAndPersist: () => undefined,
    supportedLocales: SUPPORTED_LOCALES,
    localeLabels: LOCALE_LABELS,
  };
  return renderToStaticMarkup(
    createElement(OfflineModeProvider, connection === 'shell' ? { shell: true } : { forced: connection }, createElement(LocaleContext.Provider, { value: locale }, element)),
  );
}

Given('I am offline', function (this: ReadOnlyWorld) {
  stateOf(this).connection = 'offline';
});

// ---- indicator ----------------------------------------------------------------------------------------------------

Then('a banner says {string} and the header shows an offline badge', function (this: ReadOnlyWorld, wording: string) {
  const { connection } = stateOf(this);
  const banner = render(connection, createElement(OfflineBanner));
  assert.match(banner, /role="status"/);
  assert.match(banner, /Offline/);
  // The time is read from the saved copy once the page runs in a browser; the wording is the dictionary's.
  assert.equal(dict['offlineMode.banner.offlineSaved'], wording.replace('<time>', '{time}'));
  assert.match(render(connection, createElement(OfflineBadge)), /data-testid="offline-badge"/);
});

// In the scenario of the shell (Story 4.3.5): what the page that the service worker gave says at the top.
Then('a banner says that there is no connection to the server and that I see my saved songs', function () {
  assert.match(render('shell', createElement(OfflineBanner)), /No connection to the server, you see your saved songs/);
});

When('the device comes back online', function (this: ReadOnlyWorld) {
  stateOf(this).connection = 'online';
});

Then('the banner disappears', function (this: ReadOnlyWorld) {
  const { connection } = stateOf(this);
  assert.equal(render(connection, createElement(OfflineBanner)), '');
  assert.equal(render(connection, createElement(OfflineBadge)), '');
});

// ---- save actions -------------------------------------------------------------------------------------------------

/** What each row of the outline covers: the files of `lib/offline/writeEntryPoints.ts` that carry it. */
const ACTION_FILES: Record<string, string[]> = {
  'create, edit, delete or publish a song': [
    'components/song/SongForm.tsx', 'components/song/SongMenuSheet.tsx', 'hooks/useDeleteSong.ts', 'app/songs/[id]/page.tsx',
    'components/common/Header.tsx', 'components/common/CreateSheet.tsx', 'components/common/Sidebar.tsx',
  ],
  'link a song as a version of another song': ['components/song/LinkSongSheet.tsx', 'components/song/SuggestSongSheet.tsx'],
  'create, rename, delete or reorder a playlist, change its visibility': [
    'components/playlists/CreatePlaylistForm.tsx', 'components/playlists/PlaylistDetailHeader.tsx', 'hooks/usePlaylistRename.ts',
    'components/playlists/PlaylistContextMenu.tsx', 'components/playlists/PlaylistDetailClient.tsx',
  ],
  'add or remove a song to a playlist': [
    'components/playlists/PlaylistPicker.tsx', 'components/playlists/AddSongsSheet.tsx', 'components/playlists/PlaylistDetailClient.tsx',
  ],
  'favourite (heart)': ['hooks/useToggleFavorite.ts', 'components/home/SongCard.tsx', 'components/song/SongActionBar.tsx'],
  'record, upload, rename, share, publish, attribute or delete a take': [
    'components/song/AudioRecorder.tsx', 'components/song/TakeActionsSheet.tsx', 'components/song/RecordingShareModal.tsx',
    'components/song/RecordingPublishModal.tsx', 'components/song/RecordingAttributionModal.tsx', 'components/song/RehearsalDrawer.tsx',
  ],
  'change profile, password or e-mail notifications; sign out everywhere': [
    'components/account/settings/ProfileSettings.tsx', 'components/account/settings/SecuritySettings.tsx',
    'components/account/settings/PreferencesSettings.tsx',
  ],
  'export a playlist as PDF': ['hooks/usePlaylistPdfExport.ts'],
};
const HOOK_CALL = /\buse(OfflineReadOnly|OfflineMode)\s*\(/;
const usesHelper = (text: string) =>
  READ_ONLY_HELPERS.some((helper) => new RegExp(`from ['"]@/${helper.replace(/\.tsx?$/, '')}['"]`).test(text));

Then(/^(.+) is shown greyed out with the hint "Not available offline" and does nothing$/, function (this: ReadOnlyWorld, action: string) {
  const files = ACTION_FILES[action];
  assert.ok(files, `the outline row "${action}" has no entry in ACTION_FILES`);
  const registered = new Set(WRITE_ENTRY_POINTS.map((entry) => entry.file));
  for (const file of files) {
    assert.ok(registered.has(file), `${file} is not in the list of write entry points`);
    const text = source(file);
    assert.ok(HOOK_CALL.test(text) || usesHelper(text), `${file} does not ask the read-only hook`);
    // "does nothing": the file keeps the read-only state in its handlers or its disabled controls.
    assert.match(text, /readOnly|ReadOnly|WriteLink/, `${file} never uses the read-only state`);
  }
  // "greyed out with the hint": the link helper shows what every control shows, in the user's language.
  const link = render(this.readOnly.connection, createElement(WriteLink, { href: '/songs/new' }, 'Add song'));
  assert.match(link, /aria-disabled="true"/);
  assert.ok(link.includes(`title="${HINT}"`), link);
  assert.doesNotMatch(link, /href=/);
  assert.equal(dict['offlineMode.notAvailable'], HINT);
});

// ---- settings that stay usable ------------------------------------------------------------------------------------

Then(
  /^theme, language, keep-awake and auto-hide navigation still work \(they are stored on the device\)$/,
  function () {
    const text = source('components/account/settings/PreferencesSettings.tsx');
    // Only the e-mail notifications row (a database write) asks the hook; the other rows never mention it.
    const emailRow = text.slice(text.indexOf('function EmailNotificationsRow'), text.indexOf('export default function PreferencesSettings'));
    const rest = text.replace(emailRow, '');
    assert.match(emailRow, /useOfflineReadOnly\(/);
    assert.doesNotMatch(rest, /offlineReadOnly|offlineHint/);
    for (const key of ['theme', 'keepScreenAwake', 'autoHideBottomNav']) {
      assert.match(rest, new RegExp(`setPreference\\(['"]${key}['"]`));
    }
    assert.match(rest, /<LanguageSelector \/>/);
  },
);

// ---- sign out -----------------------------------------------------------------------------------------------------

Given('I am offline and my library is stored', async function (this: ReadOnlyWorld) {
  const state = stateOf(this);
  state.connection = 'offline';
  state.cookie = 'sb-auth-token.0=base64-session';
  const library = await openLibrary(USER_A);
  await library.writeBatch({ ...FULL_BATCH, syncedAt: '2026-12-30T12:00:00Z' });
  library.close();
  assert.ok(await storedLibrary(), 'the library should be stored');
});

async function storedLibrary(): Promise<boolean> {
  const library = await openStoredLibrary();
  library?.close();
  return library !== null;
}

When('I choose to sign out', function (this: ReadOnlyWorld) {
  // Offline, choosing to sign out only opens the warning: nothing is signed out or wiped yet.
  const state = stateOf(this);
  assert.notEqual(state.connection, 'online');
  state.warned = true;
});

Then(
  'a warning says that my saved songs are removed from this device and that I can only sign in again with a connection',
  function () {
    assert.match(dict['offlineMode.signOut.body'], /saved songs are removed from this device/);
    assert.match(dict['offlineMode.signOut.body'], /only sign in again with a connection/);
    for (const locale of SUPPORTED_LOCALES) {
      assert.ok((DICTIONARIES[locale] as Record<string, string>)['offlineMode.signOut.body']?.length, `${locale} has the warning`);
    }
  },
);

When('I cancel', function (this: ReadOnlyWorld) {
  // Cancel closes the warning and calls nothing.
  stateOf(this).warned = false;
});

Then('I stay signed in and my library is kept', async function (this: ReadOnlyWorld) {
  const state = stateOf(this);
  assert.equal(state.signOutCalls, 0);
  assert.match(state.cookie, /sb-auth-token/);
  assert.ok(await storedLibrary());
});

When('I choose to sign out again and confirm', async function (this: ReadOnlyWorld) {
  const state = stateOf(this);
  const result = await signOutThisDevice({
    signOut: async (options) => {
      assert.deepEqual(options, { scope: 'local' });
      state.signOutCalls += 1;
      state.cookie = '';
      // Offline the revoke request fails; the session is gone from the device anyway.
      throw new TypeError('Failed to fetch');
    },
    cookies: () => state.cookie,
    removeSession: () => assert.fail('the Supabase client has removed the session already'),
    wipe: wipeLibrary,
  });
  assert.deepEqual(result, { signedOut: true, libraryWiped: true });
});

Then('I am signed out and the library is wiped at once', async function (this: ReadOnlyWorld) {
  const state = stateOf(this);
  assert.equal(state.signOutCalls, 1);
  assert.equal(state.cookie, '');
  assert.equal(await storedLibrary(), false);
});

// ---- media --------------------------------------------------------------------------------------------------------

When('a song has YouTube, Spotify or SoundCloud links or recordings', function () {
  const drawer = source('components/song/RehearsalDrawer.tsx');
  for (const kind of ['youtube', 'spotify', 'soundcloud', 'recordings']) {
    assert.match(drawer, new RegExp(`<OfflineMediaNotice kind="${kind}"`), `the practice drawer has no ${kind} notice`);
  }
});

Then('each media block shows {string} instead of an embed or spinner', function (this: ReadOnlyWorld, text: string) {
  for (const kind of ['youtube', 'spotify', 'soundcloud', 'recordings'] as OfflineMediaKind[]) {
    const html = render(stateOf(this).connection, createElement(OfflineMediaNotice, { kind }));
    assert.ok(html.includes(text), html);
    assert.doesNotMatch(html, /<iframe|animate-spin/);
  }
});

// ---- background writes --------------------------------------------------------------------------------------------

When('I open a song', function () {
  // The song page and the home page start their silent writes in these two places.
  for (const file of ['hooks/useRecordSongView.ts', 'components/home/UpdateLastSeen.tsx']) {
    assert.match(source(file), /useOfflineMode\(\)/, `${file} reads the connection state`);
  }
  assert.match(source('app/songs/[id]/page.tsx'), /useRecordSongView\(/);
});

Then('no view is recorded and no {string} update is attempted', function (this: ReadOnlyWorld, _label: string) {
  // Proven with the real hook and component in testing/unit/tests/hooks/silentWritesOffline.test.tsx; here both
  // return before the server action when the state is read-only.
  assert.match(source('hooks/useRecordSongView.ts'), /if \(readOnly\) return;\s*\n\s*if \(songId && signedIn\)/);
  assert.match(source('components/home/UpdateLastSeen.tsx'), /if \(readOnly\) return;\s*\n\s*updateLastSeen\(\)/);
});
