// @vitest-environment jsdom
// Story 4.6.11 (#849): every play button goes through the shared audio provider, which checks
// access under the viewer's own rights at the moment of play.
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AudioProvider, useAudio } from '@/components/song/AudioProvider';
import type { UserRecording } from '@/lib/actions/rehearsal';
import { FakeTakeElement } from '../../../../bdd/support/fakeTakeElement';

const sign = vi.fn();
const toastError = vi.fn();
const t = (key: string) => key;

vi.mock('sonner', () => ({ toast: { error: (...a: unknown[]) => toastError(...a) } }));
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ t, locale: 'en' }) }));
vi.mock('@/lib/actions/notifications', () => ({ sendRecordingShareEmail: vi.fn() }));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: { getSession: async () => ({ data: { session: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }) },
    storage: { from: () => ({ createSignedUrl: sign }) },
  }),
}));

const elements: FakeTakeElement[] = [];
class BrowserAudio extends FakeTakeElement {
  constructor() {
    super();
    elements.push(this);
  }
  canPlayType() {
    return 'maybe';
  }
}

const take: UserRecording = {
  id: 'r1',
  user_id: 'owner',
  song_version_id: 'v1',
  recording_name: 'Take',
  storage_path: 'owner/v1/r1.webm',
  created_at: '2026-12-07T10:00:00Z',
  audioUrl: 'list-link',
  is_owner: false,
};

const refused = { data: null, error: { name: 'StorageApiError', status: 400, statusCode: '404', message: 'Object not found' } };

function Probe({ recording }: { recording: UserRecording }) {
  const { handleTogglePlay, stopActiveRecording, activePlaybackId } = useAudio();
  return (
    <>
      <button onClick={() => void handleTogglePlay(recording, recording.audioUrl)}>play</button>
      <button onClick={stopActiveRecording}>close</button>
      <p data-testid="active">{activePlaybackId ?? 'none'}</p>
    </>
  );
}

function setup(recording: UserRecording = take) {
  const client = new QueryClient();
  client.setQueryData(['song-recordings', 'v1'], [take, { ...take, id: 'r2' }]);
  client.setQueryData(['profile-recording-ids', 'singer'], ['r1', 'r2']);
  render(
    <QueryClientProvider client={client}>
      <AudioProvider>
        <Probe recording={recording} />
      </AudioProvider>
    </QueryClientProvider>,
  );
  return client;
}

const press = () => act(async () => { fireEvent.click(screen.getByText('play')); });
const listed = (client: QueryClient) =>
  client.getQueryData<UserRecording[]>(['song-recordings', 'v1'])!.map((r) => r.id);

beforeEach(() => {
  elements.length = 0;
  sign.mockReset();
  toastError.mockReset();
  vi.stubGlobal('Audio', BrowserAudio);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('AudioProvider access check', () => {
  it('plays somebody else’s take with a fresh short link', async () => {
    sign.mockResolvedValue({ data: { signedUrl: 'fresh-link' }, error: null });
    setup();
    await press();
    expect(sign).toHaveBeenCalledWith('owner/v1/r1.webm', 300);
    expect(elements[0].src).toBe('fresh-link');
    expect(elements[0].paused).toBe(false);
    expect(screen.getByTestId('active').textContent).toBe('r1');
  });

  it('a take that became private does not play, leaves the list and gets a message', async () => {
    sign.mockResolvedValue(refused);
    const client = setup();
    await press();
    expect(elements[0].log).not.toContain('play');
    expect(screen.getByTestId('active').textContent).toBe('none');
    expect(listed(client)).toEqual(['r2']);
    expect(client.getQueryData(['profile-recording-ids', 'singer'])).toEqual(['r2']);
    expect(toastError.mock.calls[0][0]).toBe('rehearsal.recording.unavailable');
  });

  it('a network error keeps the take in the list and does not call it unavailable', async () => {
    sign.mockResolvedValue({ data: null, error: { name: 'StorageUnknownError', message: 'fetch failed' } });
    const client = setup();
    await press();
    expect(listed(client)).toEqual(['r1', 'r2']);
    expect(toastError.mock.calls[0][0]).toBe('rehearsal.recording.loadFailed');
  });

  it('plays the owner’s own take from the link of the list, without a request', async () => {
    setup({ ...take, is_owner: true, audioUrlExpiresAt: Date.now() + 3_600_000 });
    await press();
    expect(sign).not.toHaveBeenCalled();
    expect(elements[0].src).toBe('list-link');
    expect(elements[0].paused).toBe(false);
  });
});

describe('after a refusal', () => {
  it('the next play of the same take works, with a new element touched inside the tap', async () => {
    sign.mockResolvedValueOnce(refused).mockResolvedValue({ data: { signedUrl: 'fresh-link' }, error: null });
    setup();
    await press();
    await press();
    expect(elements).toHaveLength(2);
    expect(elements[1].log).toEqual(['load', 'src fresh-link', 'play']);
  });
});

describe('lock screen and headset buttons', () => {
  const handlers: Record<string, (() => void) | null> = {};
  beforeEach(() => {
    Object.keys(handlers).forEach((k) => delete handlers[k]);
    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: { setActionHandler: (action: string, fn: (() => void) | null) => { handlers[action] = fn; } },
    });
  });
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'mediaSession');
  });

  const close = () => act(async () => { fireEvent.click(screen.getByText('close')); });

  it('cannot start somebody else\u2019s take after the player was closed, and the app still can', async () => {
    sign.mockResolvedValue({ data: { signedUrl: 'fresh-link' }, error: null });
    setup();
    await press();
    await close();
    elements[0].log = [];
    // Without a handler a browser would resume the loaded element by itself.
    expect(typeof handlers.play).toBe('function');
    await act(async () => handlers.play?.());
    expect(elements[0].log).toEqual([]);
    await press();
    expect(elements[0].paused).toBe(false);
    expect(sign).toHaveBeenCalledTimes(2);
  });

  it('are left to the browser when only my own take was closed', async () => {
    setup({ ...take, is_owner: true, audioUrlExpiresAt: Date.now() + 3_600_000 });
    await press();
    await close();
    expect(handlers.play ?? null).toBeNull();
  });

  it('resume somebody else\u2019s take through the same check', async () => {
    sign.mockResolvedValueOnce({ data: { signedUrl: 'fresh-link' }, error: null }).mockResolvedValueOnce(refused);
    setup();
    await press();
    await act(async () => handlers.pause?.());
    elements[0].log = [];
    await act(async () => handlers.play?.());
    expect(sign).toHaveBeenCalledTimes(2);
    expect(elements[0].log).not.toContain('play');
    expect(screen.getByTestId('active').textContent).toBe('none');
  });
});
