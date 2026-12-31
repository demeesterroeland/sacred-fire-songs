// @vitest-environment jsdom
// Story 4.3.7 (#363): offline the recordings and the media of a song show "Not available offline", and every save on a
// take (record, upload, rename, share, publish, attribute, delete) is greyed out with the hint and does nothing (L3).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';
import type { UserRecording } from '@/lib/actions/rehearsal';

const dict = DICTIONARIES.en as Record<string, string>;
const auth = vi.hoisted(() => ({ user: { id: 'me', role: 'member' } as { id: string; role: string } | null }));
const actions = vi.hoisted(() => ({
  getUserRecordings: vi.fn(async () => []),
  getSongIsPublic: vi.fn(),
  deleteUserRecording: vi.fn(),
  renameUserRecording: vi.fn(),
  reorderUserRecordings: vi.fn(),
  unpublishRecording: vi.fn(),
  publishRecording: vi.fn(async () => ({ success: true })),
  uploadRehearsalRecording: vi.fn(),
  searchUsersForSharing: vi.fn(async () => []),
  getOwnSingerEmail: vi.fn(async () => ({ ok: true, email: null })),
  shareRecording: vi.fn(),
  unshareRecording: vi.fn(async () => ({ success: true })),
  updateSingerAttribution: vi.fn(async () => ({ success: true })),
}));
const audio = vi.hoisted(() => ({
  activePlaybackId: null, activeRecording: null, audioElements: {}, isRecordingPlaying: false, recordingCurrentTime: 0,
  recordingDuration: 1, handleTogglePlay: vi.fn(), pauseActiveRecording: vi.fn(), stopActiveRecording: vi.fn(),
  seekActiveRecording: vi.fn(), seekRelativeActiveRecording: vi.fn(), clearAudioElements: vi.fn(),
}));

vi.mock('@/components/song/AudioProvider', () => ({ useAudio: () => audio }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: auth.user }) }));
vi.mock('@/hooks/useMarkSongNotificationsRead', () => ({ useMarkSongNotificationsRead: () => {} }));
vi.mock('@/components/song/AudioRecorder', () => ({
  default: ({ onDirtyChange }: { onDirtyChange?: (dirty: boolean) => void }) => (
    <div data-testid="recorder">
      <button onClick={() => onDirtyChange?.(true)}>start a take</button>
      <button onClick={() => onDirtyChange?.(false)}>discard the take</button>
    </div>
  ),
}));
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, v?: Record<string, string | number>) => (dict[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => String(v?.[n] ?? '')),
  }),
}));
vi.mock('next/navigation', () => ({ usePathname: () => '/songs/s1', useSearchParams: () => new URLSearchParams() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn(), warning: vi.fn() } }));
vi.mock('@/lib/actions/rehearsal', () => actions);
vi.mock('@/lib/actions/singerAttribution', () => ({ updateSingerAttribution: actions.updateSingerAttribution }));

import RehearsalDrawer from '@/components/song/RehearsalDrawer';
import TakeActionsSheet, { type TakeActionHandlers } from '@/components/song/TakeActionsSheet';
import RecordingShareModal from '@/components/song/RecordingShareModal';
import RecordingPublishModal from '@/components/song/RecordingPublishModal';
import RecordingAttributionModal from '@/components/song/RecordingAttributionModal';

const HINT = 'Not available offline';
const OFFLINE_STATES: ConnectionState[] = ['offline', 'server-unreachable'];
const take = {
  id: 'r1', user_id: 'me', song_version_id: 'v1', recording_name: 'Morning take', storage_path: 'me/r1',
  created_at: '2026-12-07T10:00:00Z', audioUrl: 'x', is_owner: true, is_public: false, shared_with: [{ id: 's1', user_id: 'u2', full_name: 'Ana' }],
  singer_name: 'Ana', singer_profile_id: null,
} as unknown as UserRecording;

const mount = (forced: ConnectionState, ui: React.ReactNode) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: 0 } } });
  const at = (state: ConnectionState) => (
    <QueryClientProvider client={client}>
      <OfflineModeProvider forced={state}>{ui}</OfflineModeProvider>
    </QueryClientProvider>
  );
  const view = render(at(forced));
  return { ...view, connectionBecomes: (state: ConnectionState) => view.rerender(at(state)) };
};
const greyedOut = (element: HTMLElement) => {
  expect((element as HTMLButtonElement).disabled || element.getAttribute('aria-disabled') === 'true').toBe(true);
  expect(element.getAttribute('title')).toBe(HINT);
};
const settle = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 20)); });

beforeEach(() => {
  auth.user = { id: 'me', role: 'member' };
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  Object.values(actions).forEach((fn) => fn.mockClear());
});

describe('practice drawer: media and recordings', () => {
  const drawer = () => (
    <RehearsalDrawer
      isOpen onClose={() => {}} songVersionId="v1" songTitle="Song" songAuthor="Author"
      youtubeUrl="https://youtu.be/abcdefghijk" spotifyUrl="https://open.spotify.com/track/abc123" soundcloudUrl="https://soundcloud.com/a/b"
    />
  );

  it('embeds the media and has the recorder online', async () => {
    const { container } = mount('online', drawer());
    await settle();
    expect(container.ownerDocument.querySelectorAll('iframe').length).toBe(3);
    expect(screen.getByTestId('recorder')).toBeTruthy();
    expect(screen.queryByTestId('offline-media-youtube')).toBeNull();
  });

  it.each(OFFLINE_STATES)('shows a notice for every media block, no embed and no recorder, when %s', async (forced) => {
    mount(forced, drawer());
    await settle();
    for (const kind of ['youtube', 'spotify', 'soundcloud', 'recordings']) {
      expect(screen.getByTestId(`offline-media-${kind}`).textContent).toContain(HINT);
    }
    expect(document.querySelectorAll('iframe').length).toBe(0);
    expect(screen.queryByTestId('recorder')).toBeNull();
    expect(actions.getUserRecordings).not.toHaveBeenCalled();
  });

  it.each(OFFLINE_STATES)('keeps a take that is not saved yet when the app becomes %s, until you discard it', async (state) => {
    const { connectionBecomes } = mount('online', drawer());
    await settle();
    const recorder = screen.getByTestId('recorder');
    fireEvent.click(screen.getByText('start a take'));
    connectionBecomes(state);
    // The same element: a new one would have lost the take.
    expect(screen.getByTestId('recorder')).toBe(recorder);
    expect(screen.getByTestId('offline-media-recordings').textContent).toContain(HINT);
    expect(screen.queryByText(dict['practice.takes.mine'])).toBeNull();
    fireEvent.click(screen.getByText('discard the take'));
    expect(screen.queryByTestId('recorder')).toBeNull();
  });
});

describe('take actions', () => {
  const handlers = (): TakeActionHandlers => ({
    play: vi.fn(), rename: vi.fn(), download: vi.fn(), share: vi.fn(), singer: vi.fn(), visibility: vi.fn(), copyLink: vi.fn(), delete: vi.fn(),
  });
  const open = (forced: ConnectionState, on = handlers()) => {
    mount(forced, <TakeActionsSheet take={take} open onOpenChange={() => undefined} isPlaying={false} on={on} />);
    return on;
  };
  const action = (id: string) => document.querySelector(`[data-action="${id}"]`) as HTMLButtonElement;

  it.each(OFFLINE_STATES)('greys out rename, share, singer, visibility and delete when %s', (forced) => {
    const on = open(forced);
    for (const id of ['rename', 'share', 'singer', 'visibility', 'delete']) {
      greyedOut(action(id));
      fireEvent.click(action(id));
    }
    expect(on.delete).not.toHaveBeenCalled();
    expect(on.rename).not.toHaveBeenCalled();
  });

  it('keeps every action online', () => {
    open('online');
    for (const id of ['rename', 'share', 'singer', 'visibility', 'delete']) expect(action(id).disabled).toBe(false);
  });
});

describe('take dialogs', () => {
  it.each(OFFLINE_STATES)('greys out making the song public and revoking a share in the share dialog when %s', (forced) => {
    mount(forced, <RecordingShareModal recording={take} isOpen onClose={vi.fn()} songIsPublic={false} canMakeSongPublic onMakeSongPublic={vi.fn()} />);
    greyedOut(screen.getByRole('button', { name: dict['recording.sharing.privateSongPrompt.confirm'] }));
  });

  it.each(OFFLINE_STATES)('greys out revoking a share on a public song when %s', (forced) => {
    mount(forced, <RecordingShareModal recording={take} isOpen onClose={vi.fn()} songIsPublic />);
    const revoke = screen.getByRole('button', { name: dict['recording.sharing.revoke'] });
    expect((revoke as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(revoke);
    expect(actions.unshareRecording).not.toHaveBeenCalled();
  });

  it.each(OFFLINE_STATES)('greys out publishing a take when %s, even after consent', (forced) => {
    mount(forced, <RecordingPublishModal recording={take} isOpen onClose={vi.fn()} onPublished={vi.fn()} songTitle="Song" songIsPublic />);
    fireEvent.click(screen.getByRole('checkbox'));
    const publish = screen.getByRole('button', { name: new RegExp(`^${dict['recording.publish.confirmButton']}$`) });
    greyedOut(publish);
    fireEvent.click(publish);
    expect(actions.publishRecording).not.toHaveBeenCalled();
  });

  it.each(OFFLINE_STATES)('greys out saving and removing a singer when %s', (forced) => {
    mount(forced, <RecordingAttributionModal recording={take} isOpen onClose={vi.fn()} onAttributionUpdated={vi.fn()} />);
    greyedOut(screen.getByRole('button', { name: dict['recording.attribution.saveButton'] }));
    const remove = screen.getByRole('button', { name: dict['recording.attribution.removeButton'] });
    greyedOut(remove);
    fireEvent.click(remove);
    expect(actions.updateSingerAttribution).not.toHaveBeenCalled();
  });
});
