/**
 * What the offline shell shows for an address (Story 4.3.5, #361). The service worker answers every page with the same
 * shell, which then looks at the address bar.
 */
export type ShellView =
  | { view: 'home' | 'songs' | 'playlists' }
  | { view: 'song' | 'playlist'; id: string }
  /** The page exists online only. */
  | { view: 'none' };

export function resolveShellView(pathname: string): ShellView {
  void pathname;
  return { view: 'none' };
}
