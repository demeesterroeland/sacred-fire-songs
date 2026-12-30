// @vitest-environment jsdom
// Story 4.6.11 (#849), review findings 3 and 6: the practice drawer and a take that is still
// being checked, or a list that belongs to the previous user.
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RehearsalDrawer from '@/components/song/RehearsalDrawer';

const auth = vi.hoisted(() => ({ user: null as { id: string; role: string } | null }));
const getUserRecordings = vi.hoisted(() => vi.fn());
const audio = vi.hoisted(() => ({
  activePlaybackId: null as string | null,
  activeRecording: null,
  audioElements: {},
  isRecordingPlaying: false,
  recordingCurrentTime: 0,
  recordingDuration: 1,
  handleTogglePlay: vi.fn(),
  pauseActiveRecording: vi.fn(),
  stopActiveRecording: vi.fn(),
  seekActiveRecording: vi.fn(),
  seekRelativeActiveRecording: vi.fn(),
  clearAudioElements: vi.fn(),
}));

vi.mock('@/components/song/AudioProvider', () => ({ useAudio: () => audio }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: auth.user }) }));
vi.mock('@/hooks/useMarkSongNotificationsRead', () => ({ useMarkSongNotificationsRead: () => {} }));
vi.mock('@/components/song/AudioRecorder', () => ({ default: () => null }));
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ locale: 'en', t: (k: string) => k }) }));
vi.mock('next/navigation', () => ({ usePathname: () => '/songs/s1', useSearchParams: () => new URLSearchParams() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/lib/actions/rehearsal', () => ({
  getUserRecordings,
  getSongIsPublic: vi.fn(),
  deleteUserRecording: vi.fn(),
  renameUserRecording: vi.fn(),
  reorderUserRecordings: vi.fn(),
  unpublishRecording: vi.fn(),
}));

const mine = {
  id: 'r1', user_id: 'me', song_version_id: 'v1', recording_name: 'My secret take', storage_path: 'me/r1',
  created_at: '2026-12-07T10:00:00Z', audioUrl: 'x', is_owner: true,
};

const client = () => new QueryClient({ defaultOptions: { queries: { retry: 0 } } });
const ui = (queries: QueryClient) => (
  <QueryClientProvider client={queries}>
    <RehearsalDrawer isOpen onClose={() => {}} songVersionId="v1" songTitle="Song" songAuthor="Author" youtubeUrl="https://youtu.be/abcdefghijk" />
  </QueryClientProvider>
);
const settle = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 20)); });

beforeEach(() => {
  auth.user = null;
  audio.pauseActiveRecording.mockReset();
  getUserRecordings.mockReset();
  getUserRecordings.mockResolvedValue([]);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});
afterEach(cleanup);

describe('a reference track started in its own player', () => {
  it('cancels a take that is still being checked', async () => {
    render(ui(client()));
    await settle();
    expect(audio.pauseActiveRecording).not.toHaveBeenCalled();
    // The take is not playing yet; the YouTube player says it started.
    await act(async () => {
      window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ event: 'onStateChange', info: 1 }) }));
    });
    expect(audio.pauseActiveRecording).toHaveBeenCalled();
  });
});

describe('when the user changes', () => {
  const user = { id: 'me', role: 'member' };

  async function openSignedIn() {
    auth.user = user;
    getUserRecordings.mockResolvedValue([mine]);
    const queries = client();
    const view = render(ui(queries));
    await settle();
    expect(screen.getAllByText('My secret take').length).toBeGreaterThan(0);
    return { queries, view };
  }

  it('the previous list goes, also when the reload fails', async () => {
    const { queries, view } = await openSignedIn();
    getUserRecordings.mockRejectedValue(new Error('Could not load the recordings'));
    // Signing out clears the query cache (hooks/useAuth.tsx).
    queries.clear();
    auth.user = null;
    view.rerender(ui(queries));
    await settle();
    // A guest's tabs do not show own takes, but the mini player still held them: the next
    // member on this device would see whatever the drawer kept.
    auth.user = { id: 'other', role: 'member' };
    view.rerender(ui(queries));
    await settle();
    expect(screen.queryByText('My secret take')).toBeNull();
  });

  it('the list is loaded again for another member', async () => {
    const { queries, view } = await openSignedIn();
    getUserRecordings.mockResolvedValue([{ ...mine, id: 'r2', recording_name: 'Their take' }]);
    auth.user = { id: 'other', role: 'member' };
    view.rerender(ui(queries));
    await settle();
    expect(screen.queryByText('My secret take')).toBeNull();
    expect(screen.getAllByText('Their take').length).toBeGreaterThan(0);
  });

  it('a list that arrives while the user is still being resolved is kept', async () => {
    getUserRecordings.mockResolvedValue([mine]);
    const queries = client();
    const view = render(ui(queries));
    await settle();
    auth.user = user;
    view.rerender(ui(queries));
    await settle();
    expect(screen.getAllByText('My secret take').length).toBeGreaterThan(0);
  });
});
