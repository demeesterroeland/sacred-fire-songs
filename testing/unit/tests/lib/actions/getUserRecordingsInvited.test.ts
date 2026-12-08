// Story 3.6.7 (#674): "Pending invite" needs to know whether an invitation was really sent. Only the owner's
// own takes without a singer profile are asked about, and only through the owner-only database function.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getUserRecordings } from '@/lib/actions/rehearsal';

const getUser = vi.fn();
const from = vi.fn();
const rpc = vi.fn();

vi.mock('@/lib/actions/notifications', () => ({ sendRecordingShareEmail: vi.fn() }));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: { getUser },
    from,
    rpc,
    storage: { from: () => ({ createSignedUrls: async (paths: string[]) => ({ data: paths.map((path) => ({ path, signedUrl: 'https://audio.test/x', error: null })), error: null }) }) },
  }),
}));

const mine = { id: 'mine-named', user_id: 'me', song_version_id: 'v1', recording_name: 'A', storage_path: 'me/a', singer_name: 'Ana', singer_profile_id: null, is_public: false, created_at: '2026-11-06T10:00:00Z' };
const mineLinked = { ...mine, id: 'mine-linked', singer_profile_id: 'p1' };
const mineNoSinger = { ...mine, id: 'mine-nobody', singer_name: null };
const theirs = { ...mine, id: 'theirs-named', user_id: 'other', is_public: true };

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  getUser.mockResolvedValue({ data: { user: { id: 'me' } } });
  rpc.mockResolvedValue({ data: [{ recording_id: 'mine-named' }], error: null });
  const rows = (data: unknown[]) => ({
    select: () => {
      const chain: Record<string, unknown> = {};
      chain.eq = () => chain;
      chain.in = () => chain;
      chain.order = () => chain;
      chain.then = (resolve: (v: unknown) => unknown) => resolve({ data, error: null });
      return chain;
    },
  });
  from.mockImplementation((table: string) => {
    if (table === 'user_recordings') return rows([mine, mineLinked, mineNoSinger, theirs]);
    if (table === 'public_profiles') return rows([{ id: 'p1', full_name: 'Nina', is_musician: false }]);
    return rows([]);
  });
});

describe('getUserRecordings: invited singers', () => {
  it('asks only about the owner\'s own takes that name a singer without a profile', async () => {
    await getUserRecordings('v1');
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith('own_recording_singer_invited', { p_recording_ids: ['mine-named'] });
  });

  it('flags the takes the database says were invited, and no others', async () => {
    const rows = await getUserRecordings('v1');
    const flags = Object.fromEntries(rows.map((r) => [r.id, r.singer_invited]));
    expect(flags['mine-named']).toBe(true);
    expect(flags['mine-linked']).toBeUndefined();
    expect(flags['theirs-named']).toBeUndefined();
  });

  it('does not ask at all for a guest', async () => {
    getUser.mockResolvedValue({ data: { user: null } });
    await getUserRecordings('v1');
    expect(rpc).not.toHaveBeenCalled();
  });

  it('shows no invitation when the question fails: "Singer has no account" is the safe answer', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'boom' } });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const rows = await getUserRecordings('v1');
    expect(rows.find((r) => r.id === 'mine-named')?.singer_invited).toBeFalsy();
  });
});
