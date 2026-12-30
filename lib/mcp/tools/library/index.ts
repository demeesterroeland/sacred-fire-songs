import type { McpTool } from '../tool';
import { addToPlaylist } from './addToPlaylist';
import { createPlaylist } from './createPlaylist';
import { getPlaylist } from './getPlaylist';
import { listFavorites } from './listFavorites';
import { listPlaylists } from './listPlaylists';
import { recentlyViewed } from './recentlyViewed';
import { removeFromPlaylist } from './removeFromPlaylist';
import { reorderPlaylist } from './reorderPlaylist';
import { setFavorite } from './setFavorite';

/** Tier 2, "my library" (Story 8.1.7, #713). None of these tools deletes a playlist. */
export const LIBRARY_TOOLS: readonly McpTool[] = [
  // library:read
  listPlaylists,
  getPlaylist,
  listFavorites,
  recentlyViewed,
  // library:write
  createPlaylist,
  addToPlaylist,
  removeFromPlaylist,
  reorderPlaylist,
  setFavorite,
];
