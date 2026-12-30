// #962: an edit made in the browser (song form, delete, publish) tells the server that the cached guest song list is
// out of date. Only a signed-in person may do that, so a bot cannot keep the cache empty by calling the action.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ getUser: vi.fn(), invalidate: vi.fn() }));

vi.mock('@/lib/supabase/server', () => ({ createClient: async () => ({ auth: { getUser: h.getUser } }) }));
vi.mock('@/lib/songs/guestSongsTag', () => ({ invalidateGuestSongs: h.invalidate }));

import { revalidateSongCatalog } from '@/app/actions/revalidateSongCatalog';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('revalidateSongCatalog', () => {
  it('expires the guest song cache for a signed-in person', async () => {
    h.getUser.mockResolvedValue({ data: { user: { id: 'u1' } } });
    expect(await revalidateSongCatalog()).toEqual({ ok: true });
    expect(h.invalidate).toHaveBeenCalledTimes(1);
  });

  it('does nothing for a guest', async () => {
    h.getUser.mockResolvedValue({ data: { user: null } });
    expect(await revalidateSongCatalog()).toEqual({ ok: false });
    expect(h.invalidate).not.toHaveBeenCalled();
  });
});
