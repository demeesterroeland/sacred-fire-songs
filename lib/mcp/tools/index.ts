import { getSong } from './getSong';
import { getSongVersion } from './getSongVersion';
import { getSongbook } from './getSongbook';
import { LIBRARY_TOOLS } from './library';
import { listArtists } from './listArtists';
import { listCategories } from './listCategories';
import { listSongbooks } from './listSongbooks';
import { searchSongs } from './searchSongs';
import type { McpTool } from './tool';

/** Every tool the MCP server offers. A new tool is one file in this folder and one entry here. */
export const MCP_TOOLS: readonly McpTool[] = [
  getSong,
  getSongVersion,
  searchSongs,
  listCategories,
  listSongbooks,
  getSongbook,
  listArtists,
  ...LIBRARY_TOOLS,
];
