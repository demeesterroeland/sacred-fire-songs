import type { McpResource } from './resource';
import { songResource } from './song';
import { songVersionResource } from './songVersion';

/** Every resource the MCP server offers. A new resource is one file in this folder and one entry here. */
export const MCP_RESOURCES: readonly McpResource[] = [songResource, songVersionResource];
