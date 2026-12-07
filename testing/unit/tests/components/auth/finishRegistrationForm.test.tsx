// @vitest-environment jsdom
// #275 review: an invited user chooses a password on the finish-registration page (RTL, L3).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { FinishRegistrationForm } from '@/components/finish-registration-form';
import { DICTIONARIES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
const push = vi.fn();
const updateUser = vi.fn();
const profileUpdate = vi.fn();
let user: Record<string, unknown> | null;
let query = '';
let getUser: () => Promise<{ data: { user: Record<string, unknown> | null } }>;

vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ t: (k: string) => dict[k] ?? k }) }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(query),
}));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: { getUser: () => getUser(), updateUser },
    from: () => ({ update: (patch: unknown) => ({ eq: async () => profileUpdate(patch) }) }),
  }),
}));

beforeEach(() => {
  getUser = async () => ({ data: { user } });
  updateUser.mockResolvedValue({ error: null });
  profileUpdate.mockResolvedValue({ error: null });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  query = '';
});

const submit = () => fireEvent.click(screen.getByRole('button', { name: new RegExp(dict['auth.finishRegistration.submit']) }));
const fillName = () => fireEvent.change(document.getElementById('full-name')!, { target: { value: 'New Person' } });

describe('FinishRegistrationForm for an invited user', () => {
  beforeEach(() => {
    user = { id: 'u1', invited_at: '2026-12-05T12:00:00Z', user_metadata: {} };
  });

  it('cannot be submitted before the user is known (re-review M2)', async () => {
    let resolve!: () => void;
    const pending = new Promise<void>((r) => (resolve = r));
    getUser = async () => {
      await pending;
      return { data: { user } };
    };
    render(<FinishRegistrationForm />);
    const button = screen.getByRole('button', { name: new RegExp(dict['auth.finishRegistration.submit']) }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    resolve();
    await waitFor(() => expect(button.disabled).toBe(false));
    expect(screen.getByLabelText(dict['field.password'])).toBeTruthy();
  });

  it('asks for a password instead of saving when the first user check failed', async () => {
    let calls = 0;
    getUser = async () => {
      calls += 1;
      if (calls === 1) throw new Error('network');
      return { data: { user } };
    };
    render(<FinishRegistrationForm />);
    fillName();
    await waitFor(() =>
      expect((screen.getByRole('button', { name: new RegExp(dict['auth.finishRegistration.submit']) }) as HTMLButtonElement).disabled).toBe(false)
    );
    submit();
    expect(await screen.findByLabelText(dict['field.password'])).toBeTruthy();
    expect(updateUser).not.toHaveBeenCalled();
    expect(profileUpdate).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('shows password and confirmation fields', async () => {
    render(<FinishRegistrationForm />);
    expect(await screen.findByLabelText(dict['field.password'])).toBeTruthy();
    expect(screen.getByLabelText(dict['field.confirmPasswordShort'])).toBeTruthy();
  });

  it('refuses mismatching passwords and saves nothing', async () => {
    render(<FinishRegistrationForm />);
    fireEvent.change(await screen.findByLabelText(dict['field.password']), { target: { value: 'Abcdef1!x' } });
    fireEvent.change(screen.getByLabelText(dict['field.confirmPasswordShort']), { target: { value: 'different' } });
    fillName();
    submit();
    expect((await screen.findByRole('alert')).textContent).toBe(dict['settings.security.mismatch']);
    expect(updateUser).not.toHaveBeenCalled();
    expect(profileUpdate).not.toHaveBeenCalled();
  });

  it('saves the password (and marks it as chosen) and the name, then continues', async () => {
    render(<FinishRegistrationForm />);
    fireEvent.change(await screen.findByLabelText(dict['field.password']), { target: { value: 'Abcdef1!x' } });
    fireEvent.change(screen.getByLabelText(dict['field.confirmPasswordShort']), { target: { value: 'Abcdef1!x' } });
    fillName();
    submit();
    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
    expect(updateUser).toHaveBeenCalledWith({ password: 'Abcdef1!x', data: { password_set: true } });
    expect(profileUpdate).toHaveBeenCalledWith({ full_name: 'New Person' });
  });

  it('shows the translated "too weak" message and does not continue', async () => {
    updateUser.mockResolvedValue({ error: { code: 'weak_password', message: 'weak' } });
    render(<FinishRegistrationForm />);
    fireEvent.change(await screen.findByLabelText(dict['field.password']), { target: { value: 'abcdef' } });
    fireEvent.change(screen.getByLabelText(dict['field.confirmPasswordShort']), { target: { value: 'abcdef' } });
    fillName();
    submit();
    expect((await screen.findByRole('alert')).textContent).toBe(dict['errors.auth.weakPassword']);
    expect(push).not.toHaveBeenCalled();
  });
});

describe('FinishRegistrationForm for everyone else', () => {
  it('does not ask for a password after sign-up confirmation', async () => {
    user = { id: 'u2', user_metadata: {} };
    render(<FinishRegistrationForm />);
    await waitFor(() => expect(document.getElementById('full-name')).toBeInstanceOf(HTMLInputElement));
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByLabelText(dict['field.password'])).toBeNull();
    fillName();
    submit();
    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
    expect(updateUser).not.toHaveBeenCalled();
  });
});

// #845: the page to return to is untrusted, and a new member is never sent to an admin page.
describe('FinishRegistrationForm return page', () => {
  const saveName = async (next: string) => {
    user = { id: 'u3', user_metadata: {} };
    query = `next=${encodeURIComponent(next)}`;
    render(<FinishRegistrationForm />);
    const button = screen.getByRole('button', { name: new RegExp(dict['auth.finishRegistration.submit']) }) as HTMLButtonElement;
    await waitFor(() => expect(button.disabled).toBe(false));
    fillName();
    submit();
    await waitFor(() => expect(push).toHaveBeenCalledTimes(1));
    return push.mock.calls[0][0];
  };

  it('goes back to the song the person came from', async () => {
    expect(await saveName('/songs/abc')).toBe('/songs/abc');
  });

  it.each(['/admin/users', '/%61dmin/users', '//evil.example', '/auth/finish-registration'])('goes home instead of %s', async (next) => {
    expect(await saveName(next)).toBe('/');
  });
});

// #715 review: the name step comes back at every sign-in, so an existing member must not read the welcome of a
// new sign-up or an invitation.
describe('FinishRegistrationForm: wording', () => {
  const plain = 'Your account has no name yet. Add one to continue.';
  beforeEach(() => {
    user = { id: 'u1', user_metadata: {} };
  });

  it('tells a member asked at sign-in only that the name is missing', () => {
    query = 'asked=sign-in&next=%2Fsongs%2Fabc';
    render(<FinishRegistrationForm />);
    expect(screen.queryAllByText(plain)).toHaveLength(1);
    expect(screen.queryAllByText(dict['auth.finishRegistration.emailVerified'])).toHaveLength(0);
    expect(screen.queryAllByText(dict['auth.finishRegistration.description'])).toHaveLength(0);
  });

  it.each(['', 'next=%2Fsongs%2Fabc'])('welcomes a new sign-up or invitation as before (%s)', (arrival) => {
    query = arrival;
    render(<FinishRegistrationForm />);
    expect(screen.queryAllByText(dict['auth.finishRegistration.emailVerified'])).toHaveLength(1);
    expect(screen.queryAllByText(dict['auth.finishRegistration.description'])).toHaveLength(1);
    expect(screen.queryAllByText(plain)).toHaveLength(0);
  });
});

// #715 review: a name of spaces counts as no name at the next sign-in, so it must not be saved.
describe('FinishRegistrationForm: the name', () => {
  beforeEach(() => {
    user = { id: 'u1', user_metadata: {} };
  });
  const fill = async (value: string) => {
    render(<FinishRegistrationForm />);
    const button = screen.getByRole('button', { name: new RegExp(dict['auth.finishRegistration.submit']) }) as HTMLButtonElement;
    await waitFor(() => expect(button.disabled).toBe(false));
    fireEvent.change(document.getElementById('full-name')!, { target: { value } });
    submit();
  };

  it('refuses a name of only spaces', async () => {
    await fill('   ');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe(dict['auth.finishRegistration.nameLabel']));
    expect(profileUpdate).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('saves the name without the spaces around it', async () => {
    await fill('  Ann Example  ');
    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
    expect(profileUpdate).toHaveBeenCalledWith({ full_name: 'Ann Example' });
  });
});
