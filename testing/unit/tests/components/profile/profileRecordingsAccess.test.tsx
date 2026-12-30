// @vitest-environment jsdom
// Story 4.6.11 (#849): the recordings on a singer profile follow the same rule as the song page.
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider, focusManager } from '@tanstack/react-query';
import { toPlayableRecording, type ProfileRecording } from '@/lib/users/profileRecordings';

const readable = vi.fn();
const getSession = vi.fn();
const createSignedUrls = vi.fn();
const getUser = vi.fn();
let rows: unknown[] = [];

vi.mock('@/components/song/AudioProvider', () => ({
  useAudio: () => ({ activePlaybackId: null, isRecordingPlaying: false, handleTogglePlay: vi.fn() }),
}));
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ locale: 'en', t: (k: string, v?: { name?: string }) => `${k} ${v?.name ?? ''}`.trim() }) }));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ auth: { getSession }, from: () => ({ select: () => ({ eq: readable }) }) }),
}));
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser },
    from: (table: string) => ({
      select: () => ({
        eq: () =>
          table === 'public_profiles'
            ? { maybeSingle: async () => ({ data: { id: SINGER, full_name: 'Ana', is_musician: true, role: 'member' }, error: null }) }
            : { order: async () => ({ data: rows }) },
      }),
    }),
    storage: { from: () => ({ createSignedUrls }) },
  }),
}));

const SINGER = '00000000-0000-4000-a000-000000000001';

import UserProfileView from '@/components/profile/UserProfileView';
import { fetchMusicianProfile } from '@/lib/users/serverQueries';

const rec = (id: string): ProfileRecording => ({
  id, user_id: 'owner-1', recording_name: id, song_version_id: 'v-1', storage_path: `owner-1/${id}`,
  created_at: '2026-12-07T10:00:00Z', audio_url: 'x',
});

function open() {
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <UserProfileView profile={{ id: SINGER, full_name: 'Ana', avatar_url: null, is_musician: true, role: 'member', attributed_recordings: [rec('kept'), rec('hidden')] }} />
    </QueryClientProvider>,
  );
}

const comeBack = () =>
  act(async () => {
    vi.advanceTimersByTime(10_000);
    focusManager.setFocused(false);
    focusManager.setFocused(true);
    await vi.advanceTimersByTimeAsync(10);
  });

beforeEach(() => {
  vi.useFakeTimers();
  readable.mockReset();
  getSession.mockReset();
  getSession.mockResolvedValue({ data: { session: null }, error: null });
});
afterEach(() => {
  cleanup();
  focusManager.setFocused(undefined);
  vi.useRealTimers();
});

describe('singer profile', () => {
  it('drops a recording that became private when the viewer returns to the tab', async () => {
    readable.mockResolvedValue({ data: [{ id: 'kept' }], error: null });
    open();
    expect(screen.getAllByTestId('profile-recording')).toHaveLength(2);
    expect(readable).not.toHaveBeenCalled();
    await comeBack();
    expect(readable).toHaveBeenCalledWith('singer_profile_id', SINGER);
    expect(screen.getAllByTestId('profile-recording')).toHaveLength(1);
  });

  it('keeps every row when that refresh gets no answer', async () => {
    readable.mockResolvedValue({ data: null, error: { message: 'Failed to fetch' } });
    open();
    await comeBack();
    expect(readable).toHaveBeenCalled();
    expect(screen.getAllByTestId('profile-recording')).toHaveLength(2);
  });

  it('keeps shared rows when the session cannot be refreshed', async () => {
    // The request would go out as a guest, who does not see a take shared with the viewer.
    getSession.mockResolvedValue({ data: { session: null }, error: { name: 'AuthRetryableFetchError' } });
    readable.mockResolvedValue({ data: [{ id: 'kept' }], error: null });
    open();
    await comeBack();
    expect(screen.getAllByTestId('profile-recording')).toHaveLength(2);
    expect(readable).not.toHaveBeenCalled();
  });

  it('signs other people’s takes for five minutes and my own for an hour, and says which are mine', async () => {
    getUser.mockResolvedValue({ data: { user: { id: 'me' } } });
    rows = [
      { id: 'a', user_id: 'me', storage_path: 'me/a', recording_name: 'A' },
      { id: 'b', user_id: 'other', storage_path: 'other/b', recording_name: 'B' },
    ];
    createSignedUrls.mockImplementation(async (paths: string[]) => ({
      data: paths.map((path) => ({ path, signedUrl: `http://x/storage/v1/${path}`, error: null })),
    }));
    vi.setSystemTime(1_000_000);
    const profile = await fetchMusicianProfile(SINGER);
    expect(createSignedUrls.mock.calls).toEqual([[['me/a'], 3600], [['other/b'], 300]]);
    const [mine, theirs] = profile!.attributed_recordings.map(toPlayableRecording);
    expect(mine).toMatchObject({ is_owner: true, audioUrlExpiresAt: 4_600_000 });
    expect(theirs).toMatchObject({ is_owner: false, audioUrlExpiresAt: 1_300_000 });
  });
});
