// testing/bdd/features/library/own-drafts-and-favourites.feature (@unit scenarios)
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { fetchFavoritesPlaylistId } from '../../../../lib/playlists/favorites';

const playlists = [
  { id: 's-a', owner_id: 'member-a', title: 'My Favorites' },
  { id: 's-admin', owner_id: 'admin-1', title: 'My Favorites' },
  { id: 's-b', owner_id: 'member-b', title: 'My Favorites' },
];
const fakeSupabase = {
  from: () => {
    const filters: Array<[string, unknown]> = [];
    const b: Record<string, unknown> = {
      select: () => b,
      eq: (k: string, v: unknown) => (filters.push([k, v]), b),
      order: () => b,
      limit: () => b,
      maybeSingle: async () => {
        const rows = playlists.filter((r) => filters.every(([k, v]) => (r as Record<string, unknown>)[k] === v));
        return { data: rows.length === 1 ? rows[0] : null, error: rows.length > 1 ? { code: 'PGRST116' } : null };
      },
    };
    return b;
  },
};
let adminPlaylist: string | null = null;
Given('several members have a "My Favorites" playlist that an admin can read', function () {
  assert.equal(playlists.length, 3);
});
When('the admin opens the favourites list', async function () {
  adminPlaylist = await fetchFavoritesPlaylistId(fakeSupabase as never, 'admin-1');
});
Then("the list, the hearts and the counts are the admin's own favourites", function () {
  assert.equal(adminPlaylist, 's-admin');
});
