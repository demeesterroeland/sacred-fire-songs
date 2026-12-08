// Story 8.1.7 (#713): the library tools as a set. What each one does is in testing/bdd/features/mcp/mcp-library.feature.
import { describe, expect, it } from 'vitest';
import { MCP_TOOLS } from '@/lib/mcp/tools';
import { LIBRARY_TOOLS } from '@/lib/mcp/tools/library';

const toolSet = LIBRARY_TOOLS.map(({ name, scope, readOnly }) => [name, scope, readOnly]);

describe('library tools', () => {
  it('reads need library:read, writes need library:write, and none deletes a playlist', () => {
    expect(toolSet).toEqual([
      ['list_playlists', 'library:read', true],
      ['get_playlist', 'library:read', true],
      ['list_favorites', 'library:read', true],
      ['recently_viewed', 'library:read', true],
      ['create_playlist', 'library:write', false],
      ['add_to_playlist', 'library:write', false],
      ['remove_from_playlist', 'library:write', false],
      ['reorder_playlist', 'library:write', false],
      ['set_favorite', 'library:write', false],
    ]);
  });

  it('are all offered by the server', () => {
    expect(MCP_TOOLS).toEqual(expect.arrayContaining([...LIBRARY_TOOLS]));
  });
});
