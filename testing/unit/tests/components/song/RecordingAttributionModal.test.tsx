// @vitest-environment jsdom
// Story 3.6.7 (#674): the attribution dialog saves through the server action, tells the owner when the
// take was linked after the dialog loaded, and explains what an address is used for.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'sonner';
import { DICTIONARIES } from '@/lib/i18n';
import RecordingAttributionModal from '@/components/song/RecordingAttributionModal';
import type { UserRecording } from '@/lib/actions/rehearsal';

const en = DICTIONARIES.en as Record<string, string>;

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ t: (k: string) => en[k] ?? k }),
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));

const rehearsal = vi.hoisted(() => ({
  searchUsersForSharing: vi.fn(),
  getOwnSingerEmail: vi.fn(),
}));
vi.mock('@/lib/actions/rehearsal', () => rehearsal);
const singer = vi.hoisted(() => ({ updateSingerAttribution: vi.fn() }));
vi.mock('@/lib/actions/singerAttribution', () => singer);

const base = {
  id: 'r1',
  user_id: 'me',
  song_version_id: 'v1',
  recording_name: 'Morning take',
  storage_path: 'p/r1',
  created_at: '2026-11-05T10:00:00Z',
  is_owner: true,
} as unknown as UserRecording;

const unlinked = { ...base, singer_name: 'Ana', singer_profile_id: null } as UserRecording;
const linked = {
  ...base,
  singer_name: 'Nina',
  singer_profile_id: 'p-nina',
  singer_profile: { id: 'p-nina', full_name: 'Nina', avatar_url: null, is_musician: false },
} as UserRecording;

function open(recording: UserRecording) {
  const onClose = vi.fn();
  const onAttributionUpdated = vi.fn();
  render(<RecordingAttributionModal recording={recording} isOpen onClose={onClose} onAttributionUpdated={onAttributionUpdated} />);
  return { onClose, onAttributionUpdated };
}

beforeEach(() => {
  vi.clearAllMocks();
  rehearsal.searchUsersForSharing.mockResolvedValue([]);
  rehearsal.getOwnSingerEmail.mockResolvedValue({ ok: true, email: null });
  singer.updateSingerAttribution.mockResolvedValue({ success: true });
});
afterEach(cleanup);

describe('RecordingAttributionModal: plain wording (Story 4.6.9, #846)', () => {
  it('asks "Who is singing?" and offers "Save singer" and "Remove singer"', () => {
    open(unlinked);
    expect(screen.getByRole('dialog', { name: 'Who is singing?' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Save singer' }).textContent).toBe('Save singer');
    expect(screen.getByRole('button', { name: 'Remove singer' }).textContent).toBe('Remove singer');
  });
});

describe('RecordingAttributionModal: saving', () => {
  it('saves a singer without an account through the server action, with the profile the dialog loaded', async () => {
    const { onClose, onAttributionUpdated } = open(unlinked);
    fireEvent.change(screen.getByLabelText(en['recording.attribution.emailPlaceholder']), { target: { value: 'ana@example.org' } });
    fireEvent.click(screen.getByRole('button', { name: en['recording.attribution.saveButton'] }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(singer.updateSingerAttribution).toHaveBeenCalledWith('r1', {
      expectedSingerProfileId: null,
      singerProfileId: null,
      singerName: 'Ana',
      singerEmail: 'ana@example.org',
    });
    expect(onAttributionUpdated).toHaveBeenCalled();
  });

  it('says only that the attribution was saved: nothing about an invitation having gone out', async () => {
    open(unlinked);
    fireEvent.change(screen.getByLabelText(en['recording.attribution.emailPlaceholder']), { target: { value: 'ana@example.org' } });
    fireEvent.click(screen.getByRole('button', { name: en['recording.attribution.saveButton'] }));
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith(en['recording.attribution.success']));
    expect(en['recording.attribution.success']).not.toMatch(/invit/i);
  });

  it('compares with the profile it loaded when the owner picks another singer or removes the singer', async () => {
    const { onClose } = open(linked);
    fireEvent.click(screen.getByRole('button', { name: en['recording.attribution.removeButton'] }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(singer.updateSingerAttribution).toHaveBeenCalledWith('r1', {
      expectedSingerProfileId: 'p-nina',
      singerProfileId: null,
      singerName: null,
      singerEmail: null,
    });
  });

  it('tells the owner when the take was linked meanwhile, refreshes the take list and closes', async () => {
    singer.updateSingerAttribution.mockResolvedValue({ success: false, error: 'The singer of this take changed in the meantime.' });
    const { onClose, onAttributionUpdated } = open(unlinked);
    fireEvent.click(screen.getByRole('button', { name: en['recording.attribution.saveButton'] }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(en['recording.attribution.changedMeanwhile']));
    expect(en['recording.attribution.changedMeanwhile']).toMatch(/\S/);
    expect(onAttributionUpdated).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('shows the generic message for an error it does not know, and keeps the dialog open', async () => {
    singer.updateSingerAttribution.mockResolvedValue({ success: false, error: 'connection refused 127.0.0.1' });
    const { onClose } = open(unlinked);
    fireEvent.click(screen.getByRole('button', { name: en['recording.attribution.saveButton'] }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(en['recording.attribution.error']));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('shows the suspended message to a suspended account', async () => {
    singer.updateSingerAttribution.mockResolvedValue({ success: false, error: 'This account is suspended' });
    open(unlinked);
    fireEvent.click(screen.getByRole('button', { name: en['recording.attribution.saveButton'] }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(en['errors.auth.accountSuspended']));
  });
});

// #880: the owner is warned when no invitation went out.
describe('RecordingAttributionModal: no invitation was sent', () => {
  const saveWithAddress = () => {
    fireEvent.change(screen.getByLabelText(en['recording.attribution.emailPlaceholder']), { target: { value: 'ana@example.org' } });
    fireEvent.click(screen.getByRole('button', { name: en['recording.attribution.saveButton'] }));
  };

  it('warns instead of only saying "Singer saved", leaves time to read it, and closes the dialog', async () => {
    singer.updateSingerAttribution.mockResolvedValue({ success: true, inviteNotSent: true });
    const { onClose, onAttributionUpdated } = open(unlinked);
    saveWithAddress();
    await waitFor(() => expect(toast.warning).toHaveBeenCalledWith(en['recording.attribution.inviteNotSent'], { duration: 12_000 }));
    expect(toast.success).not.toHaveBeenCalled();
    expect(onAttributionUpdated).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it('says that the singer is saved, that no e-mail was sent, and what the singer can do', () => {
    expect(en['recording.attribution.inviteNotSent']).toMatch(/singer saved/i);
    expect(en['recording.attribution.inviteNotSent']).toMatch(/no invitation/i);
    expect(en['recording.attribution.inviteNotSent']).toMatch(/sign up/i);
  });

  it('does not warn after a normal save', async () => {
    open(unlinked);
    saveWithAddress();
    await waitFor(() => expect(toast.success).toHaveBeenCalled());
    expect(toast.warning).not.toHaveBeenCalled();
  });
});

describe('RecordingAttributionModal: the address field', () => {
  it('explains what the address is used for, before the owner types it, and ties the text to the field', () => {
    open(unlinked);
    const field = screen.getByLabelText(en['recording.attribution.emailPlaceholder']);
    const hint = screen.getByText(en['recording.attribution.emailHint']);
    expect(hint.id).not.toBe('');
    expect(field.getAttribute('aria-describedby')).toBe(hint.id);
  });

  it('says in plain words that one invitation names the owner and the song, and nothing else', () => {
    expect(en['recording.attribution.emailHint']).toMatch(/invitation/i);
    expect(en['recording.attribution.emailHint']).toMatch(/your name/i);
    expect(en['recording.attribution.emailHint']).toMatch(/song/i);
  });
});

// Review S4 of #842: a save can take many seconds while Cancel stays enabled. The answer of a save that
// belongs to a dialog that is gone must not close the dialog of another take.
describe('RecordingAttributionModal: a slow save', () => {
  const slow = () => {
    let release!: (v: { success: boolean }) => void;
    singer.updateSingerAttribution.mockReturnValueOnce(new Promise((resolve) => (release = resolve)));
    return () => release({ success: true });
  };

  it('does not close the dialog of another take when its own dialog was cancelled before the answer came', async () => {
    const release = slow();
    const closeFirst = vi.fn();
    const refresh = vi.fn();
    const { rerender } = render(<RecordingAttributionModal recording={unlinked} isOpen onClose={closeFirst} onAttributionUpdated={refresh} />);
    fireEvent.click(screen.getByRole('button', { name: en['recording.attribution.saveButton'] }));
    // The owner cancels (the parent unmounts the dialog) and opens another take's dialog.
    rerender(<></>);
    const closeSecond = vi.fn();
    render(<RecordingAttributionModal recording={{ ...unlinked, id: 'r2' } as UserRecording} isOpen onClose={closeSecond} onAttributionUpdated={vi.fn()} />);
    release();
    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(closeFirst).not.toHaveBeenCalled();
    expect(closeSecond).not.toHaveBeenCalled();
  });

  it('does not close the dialog either when the same dialog was reused for another take', async () => {
    const release = slow();
    const onClose = vi.fn();
    const refresh = vi.fn();
    const { rerender } = render(<RecordingAttributionModal recording={unlinked} isOpen onClose={onClose} onAttributionUpdated={refresh} />);
    fireEvent.click(screen.getByRole('button', { name: en['recording.attribution.saveButton'] }));
    rerender(<RecordingAttributionModal recording={{ ...unlinked, id: 'r2' } as UserRecording} isOpen onClose={onClose} onAttributionUpdated={refresh} />);
    release();
    await waitFor(() => expect(refresh).toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
  });

  it('still closes its own dialog when the answer comes while it is open', async () => {
    const release = slow();
    const { onClose } = open(unlinked);
    fireEvent.click(screen.getByRole('button', { name: en['recording.attribution.saveButton'] }));
    release();
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });
});
