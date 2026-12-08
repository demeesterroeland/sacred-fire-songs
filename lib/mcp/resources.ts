import { z } from 'zod';
import type { McpCaller } from './auth';
import { toolNotFound } from './errors';
import type { PatScope } from './scopes';
import { readSongDetails } from './songDetails';
import type { McpToolContext } from './tools/tool';

/**
 * Something a client can attach as context. Like a tool, a resource reads only with `caller.supabase`,
 * and a caller without `scope` does not see it.
 */
export type McpResource = {
  name: string;
  title: string;
  description: string;
  scope: PatScope;
  uriTemplate: string;
  mimeType: string;
  /** The content of the address with these template variables. */
  read(variables: Record<string, unknown>, caller: McpCaller, context: McpToolContext): Promise<string>;
};

const song: McpResource = {
  name: 'song',
  title: 'Song',
  description: 'One song by its id, as get_song answers it.',
  scope: 'songs:read',
  uriTemplate: 'sfs://songs/{id}',
  mimeType: 'application/json',
  async read(variables, { supabase }, { siteOrigin }) {
    const id = z.guid().safeParse(variables.id);
    if (!id.success) throw toolNotFound('song');
    return JSON.stringify(await readSongDetails(supabase, id.data, siteOrigin));
  },
};

export const MCP_RESOURCES: readonly McpResource[] = [
  song,
];
