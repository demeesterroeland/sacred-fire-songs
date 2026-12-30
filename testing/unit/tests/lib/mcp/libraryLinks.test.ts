// Story 8.1.7 (#713): library answers link to the site the same way the read tools do (`linkOrigin`, #711).
import { describe, expect, it } from 'vitest';
import type { McpCaller } from '@/lib/mcp/auth';
import { getPlaylist } from '@/lib/mcp/tools/library/getPlaylist';
import { recentlyViewed } from '@/lib/mcp/tools/library/recentlyViewed';
import { mcpCatalog, type McpCatalog } from '../../../../support/mcpCatalog';
import { SITE } from '../../../../support/mcpSession';

const ME = '11111111-1111-4111-8111-111111111111';

const caller = (catalog: McpCatalog) =>
  ({ kind: 'token', ownerId: ME, supabase: mcpCatalog(catalog) }) as unknown as McpCaller;

describe('web links of the library tools', () => {
  it('links a playlist on the origin of the request', async () => {
    const playlist = { id: 'p1', title: 'Circle', description: null, is_public: false, owner_id: ME };

    const answer = await getPlaylist.run({ playlist_id: 'p1' }, caller({ tables: { playlists: [playlist] } }), {
      siteOrigin: SITE,
    });

    expect(answer).toMatchObject({ playlist: { url: `${SITE}/library/playlists/p1` } });
  });

  it('links a viewed song on the origin of the request', async () => {
    const view = {
      user_id: ME,
      viewed_at: '2026-12-01T10:00:00Z',
      compositions: { id: 's1', title: 'Agua', original_author: 'Ana', authors: ['Ana'] },
    };

    const answer = await recentlyViewed.run({}, caller({ tables: { song_views: [view] } }), { siteOrigin: SITE });

    expect(answer).toMatchObject({ items: [{ url: `${SITE}/songs/s1` }] });
  });
});
