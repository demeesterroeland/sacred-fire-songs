// #681: the app and the MCP tool reorder a playlist with one database call, so it never stays half reordered.
import { describe, expect, it } from 'vitest';
import { reorderPlaylistItems } from '@/lib/playlists/mutations';
import { fakeClient } from '../../../../fixtures/supabase/fakeClient';

describe('reorderPlaylistItems', () => {
  it('hands the whole order to the database at once', async () => {
    const { client, calls } = fakeClient({ data: null, error: null });

    await expect(reorderPlaylistItems(client, 'p1', ['b', 'a'])).resolves.toEqual({ error: null });

    expect(calls.rpc).toEqual(['fn_reorder_playlist_items', { p_playlist_id: 'p1', p_item_ids: ['b', 'a'] }]);
    expect(calls.from).toBeUndefined();
  });

  it('reports the error of the database', async () => {
    const { client } = fakeClient({ data: null, error: { message: 'boom' } });
    await expect(reorderPlaylistItems(client, 'p1', ['a'])).resolves.toEqual({ error: { message: 'boom' } });
  });
});
