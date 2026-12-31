/**
 * Every place where the app saves something or leads to a save screen, and so has to be read-only while offline
 * (Story 4.3.7, #363). `testing/contracts/vitest/offline/readOnlyEntryPoints.test.ts` checks that each file here asks
 * `useOfflineReadOnly()` (or uses a helper that does), and that no client file that writes is missing from this list.
 *
 * A new write entry point: add its file here in the same change, and make it consult the hook.
 */

export interface WriteEntryPoint {
  /** Repo path of the component or hook. */
  file: string;
  /** What it saves, in a few words. */
  writes: string;
}

/** Shared pieces that call the hook themselves: a file that uses one of them counts as consulting the hook. */
export const READ_ONLY_HELPERS: readonly string[] = ['components/offline/WriteLink.tsx'];

export const WRITE_ENTRY_POINTS: readonly WriteEntryPoint[] = [
  { file: 'components/common/Header.tsx', writes: 'create menu: add song, new playlist' },
  { file: 'components/common/CreateSheet.tsx', writes: 'create sheet behind "+": add song, new playlist' },
  { file: 'components/common/Sidebar.tsx', writes: 'create entries: add song, new playlist' },
  { file: 'app/songs/SongsPageContent.tsx', writes: 'add a song, from the empty drafts list' },
  { file: 'hooks/useToggleFavorite.ts', writes: 'favourite (heart): the one hook behind every heart' },
  { file: 'components/home/SongCard.tsx', writes: 'favourite (heart) on a song row' },
  { file: 'components/song/SongActionBar.tsx', writes: 'favourite (heart) in the phone action bar' },
  { file: 'hooks/usePlaylistRename.ts', writes: 'rename a playlist (page header and list row)' },
  { file: 'hooks/usePlaylistPdfExport.ts', writes: 'export a playlist as PDF (asks the server, stores a copy)' },
  { file: 'components/playlists/PlaylistContextMenu.tsx', writes: 'rename, change visibility, delete, export a playlist' },
  { file: 'components/playlists/PlaylistDetailHeader.tsx', writes: 'visibility, description and PDF export of a playlist' },
  { file: 'components/playlists/PlaylistDetailClient.tsx', writes: 'reorder and remove songs, open the add-songs sheet' },
  { file: 'components/playlists/CreatePlaylistForm.tsx', writes: 'create a playlist (add page)' },
  { file: 'components/playlists/CreatePlaylistInput.tsx', writes: 'create a playlist (inline on the list)' },
  { file: 'components/playlists/PlaylistPicker.tsx', writes: 'add or remove a song to a playlist, create one inline' },
  { file: 'components/playlists/AddSongsSheet.tsx', writes: 'add songs to a playlist' },
  { file: 'components/song/SongForm.tsx', writes: 'create and edit a song (save as draft, publish)' },
  { file: 'components/song/SongMenuSheet.tsx', writes: 'song menu: edit, delete, publish, link or suggest as a version' },
  { file: 'components/song/LinkSongSheet.tsx', writes: 'link a song as a version of another song' },
  { file: 'components/song/SuggestSongSheet.tsx', writes: 'suggest a song as a version of another song' },
  { file: 'components/suggestions/ReviewSuggestionSheet.tsx', writes: 'accept or decline a link suggestion' },
  { file: 'components/suggestions/SuggestionsView.tsx', writes: 'review, withdraw or reopen a link suggestion' },
  { file: 'hooks/useDeleteSong.ts', writes: 'delete a song: the one hook behind every delete button' },
  { file: 'components/song/RehearsalDrawer.tsx', writes: 'rename, reorder, delete, publish and unpublish takes; the recorder' },
  { file: 'components/song/AudioRecorder.tsx', writes: 'record or upload a take' },
  { file: 'components/song/TakeActionsSheet.tsx', writes: 'take menu: rename, share, singer, visibility, delete' },
  { file: 'components/song/RecordingShareModal.tsx', writes: 'share or unshare a take, make the song public' },
  { file: 'components/song/RecordingPublishModal.tsx', writes: 'publish a take' },
  { file: 'components/song/RecordingAttributionModal.tsx', writes: 'attribute a take to a singer' },
  { file: 'app/songs/[id]/page.tsx', writes: 'song page: delete and edit buttons, publish, heart, add to playlist' },
  { file: 'components/account/settings/ProfileSettings.tsx', writes: 'save the display name, upload an avatar' },
  { file: 'components/account/settings/SecuritySettings.tsx', writes: 'change the password, sign out everywhere' },
  { file: 'components/account/settings/PreferencesSettings.tsx', writes: 'e-mail notifications switch (the other preferences live on the device)' },
  { file: 'components/account/settings/OfflineLibraryRow.tsx', writes: 'Offline Mode: off removes the saved songs, which cannot come back without a connection' },
  { file: 'components/account/settings/AccessTokensSettings.tsx', writes: 'create an access token' },
  { file: 'components/account/settings/AccessTokenList.tsx', writes: 'revoke an access token' },
  { file: 'components/account/DeleteAccountDialog.tsx', writes: 'request the deletion of an account' },
  { file: 'components/common/navigation/NotificationBell.tsx', writes: 'mark notifications read' },
  { file: 'hooks/useMarkSongNotificationsRead.ts', writes: 'background: mark a song\'s notifications read' },
  { file: 'hooks/useRecordSongView.ts', writes: 'background: record a song view for "Recently viewed"' },
  { file: 'components/home/UpdateLastSeen.tsx', writes: 'background: update "last seen"' },
  { file: 'components/common/navigation/UserProfile.tsx', writes: 'sign out (offline: warns first, signs out on this device, wipes the saved library)' },
  { file: 'components/auth/KeepAccount.tsx', writes: 'keep an account whose deletion was requested' },
  { file: 'components/admin/AdminUserRoleControl.tsx', writes: 'admin: change a role' },
  { file: 'components/admin/AdminUserSuspension.tsx', writes: 'admin: suspend or reactivate an account' },
  { file: 'components/admin/AdminUserDeletion.tsx', writes: 'admin: delete an account or undo that' },
  { file: 'components/admin/AdminUserInvitationControl.tsx', writes: 'admin: resend an invitation' },
  { file: 'components/admin/AdminUserOtpControl.tsx', writes: 'admin: regenerate a one-time password' },
  { file: 'components/admin/InviteUserDialog.tsx', writes: 'admin: invite or create an account' },
  { file: 'components/admin/AdminAccessTokens.tsx', writes: 'admin: switch MCP on or off' },
  { file: 'components/admin/CatalogEditsList.tsx', writes: 'admin: mark a catalog edit as taken over' },
  { file: 'components/admin/SingerInvitationsList.tsx', writes: 'admin: show a singer address (the database records it)' },
];

/**
 * Client files that look like writers (they call the database or a server action) but are not read-only entry points,
 * each with the reason. `readOnlyEntryPoints.test.ts` finds the writers by scanning the code; a file it finds must be
 * in `WRITE_ENTRY_POINTS` or here. An entry here that is no longer found by the scan has to go.
 */
export const AUDITED_NOT_WRITES: Readonly<Record<string, string>> = {
  'app/auth/forgot-password/page.tsx': 'signed-out page: asks for a reset mail, needs the server by nature and is no part of the offline library',
  'app/auth/sign-up-success/page.tsx': 'signed-out page: resends the confirmation mail',
  'app/auth/update-password/page.tsx': 'signed-out page behind an e-mail link',
  'components/sign-up-form.tsx': 'signed-out form: creating an account needs the server',
  'components/finish-registration-form.tsx': 'signed-out form behind an invitation link',
  'components/forgot-password-form.tsx': 'signed-out form: asks for a reset mail',
  'components/update-password-form.tsx': 'signed-out form behind an e-mail link',
  'components/logout-button.tsx': 'not used anywhere (legacy); signing out is `UserProfile`, which is registered',
  'hooks/useAuth.tsx': 'quick login for development; the sign-out is `UserProfile` + `logoutThisDevice`, which is registered',
  'hooks/useServerSessionGuard.ts': 'signs this device out when the server already cleared the session: a local clean-up, no write',
  'context/LocaleContext.tsx': 'the language is kept in a cookie and local storage on the device, which has to work offline',
  'components/common/GlobalSearchModal.tsx': 'reads the filter counts (a read-only RPC)',
  'hooks/useNotificationsQuery.ts': 'reads the notifications',
  'hooks/useOpenSuggestionCount.ts': 'reads a count',
  'components/song/AudioProvider.tsx': 'asks for the link to play a take: a read',
  'components/song/ArtistTagInput.tsx': 'only uses pure helpers of the artist module; the song is saved by `SongForm`, which is registered',
  'lib/hooks/useTaxonomy.ts': 'reads the categories and artists for suggestions; the song is saved by `SongForm`, which is registered',
};
