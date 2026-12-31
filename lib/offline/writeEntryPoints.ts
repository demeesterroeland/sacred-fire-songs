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
];
