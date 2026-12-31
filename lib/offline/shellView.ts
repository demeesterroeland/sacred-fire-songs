import { isUuid } from '@/lib/validation/uuid';

/**
 * What the offline shell shows for an address (Story 4.3.5, #361). The service worker answers every page with the same
 * shell, which then looks at the address bar.
 */
export type ShellView =
  | { view: 'home' | 'songs' | 'playlists' | 'history' }
  | { view: 'song' | 'playlist'; id: string }
  /** The page exists online only. */
  | { view: 'none' };

export function resolveShellView(pathname: string): ShellView {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return { view: 'home' };
  // Online `/library` leads to its first tab.
  if (parts[0] === 'library' && parts.length === 1) return { view: 'playlists' };
  if (parts[0] === 'library' && parts[1] === 'recently-viewed' && parts.length === 2) return { view: 'history' };
  // How many parts name the list; the next one is the id.
  const depth = parts[0] === 'songs' ? 1 : parts[0] === 'library' && parts[1] === 'playlists' ? 2 : 0;
  if (depth === 0) return { view: 'none' };
  const rest = parts.slice(depth);
  if (rest.length === 0) return { view: depth === 1 ? 'songs' : 'playlists' };
  if (rest.length > 1 || !isUuid(rest[0])) return { view: 'none' };
  return { view: depth === 1 ? 'song' : 'playlist', id: rest[0] };
}
