import { explainSong } from './explainSong';
import { planPlaylist } from './planPlaylist';
import type { McpPrompt } from './prompt';

/** Every prompt the MCP server offers. A new prompt is one file in this folder and one entry here. */
export const MCP_PROMPTS: readonly McpPrompt[] = [planPlaylist, explainSong];
