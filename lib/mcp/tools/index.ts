import { getSong } from './getSong';
import { listCategories } from './listCategories';
import { searchSongs } from './searchSongs';
import type { McpTool } from './tool';

/** Every tool the MCP server offers. A new tool is one file in this folder and one entry here. */
export const MCP_TOOLS: readonly McpTool[] = [
  getSong,
  searchSongs,
  listCategories,
];
