// @vitest-environment jsdom
// Story 6.1.42 (#768): every password field offers a show/hide toggle once at least one character is entered.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { countPaletteClasses } from '@/lib/design/paletteAudit';

const dict = DICTIONARIES.en as Record<string, string>;

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ t: (k: string) => dict[k] ?? k }),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(''),
}));
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getUser: async () => ({
        data: { user: { id: 'u1', invited_at: '2026-12-05T12:00:00Z', user_metadata: {} } },
      }),
      updateUser: vi.fn(),
    },
    from: () => ({ update: () => ({ eq: async () => ({ error: null }) }) }),
  }),
}));

import { LoginForm } from '@/components/login-form';
import { SignUpForm } from '@/components/sign-up-form';
import { FinishRegistrationForm } from '@/components/finish-registration-form';
import { UpdatePasswordForm } from '@/components/update-password-form';
import UpdatePasswordPage from '@/app/auth/update-password/page';
import SecuritySettings from '@/components/account/settings/SecuritySettings';
import type { User } from '@supabase/supabase-js';

afterEach(cleanup);

function getToggleButtons(kind: 'show' | 'hide') {
  const name = kind === 'show' ? dict['settings.security.showPassword'] : dict['settings.security.hidePassword'];
  return screen.queryAllByRole('button', { name });
}

function assertPasswordFieldToggle(input: HTMLInputElement, indexInForm = 0) {
  expect(input.type).toBe('password');
  expect(getToggleButtons('show')).toHaveLength(0);
  expect(getToggleButtons('hide')).toHaveLength(0);

  fireEvent.change(input, { target: { value: 'a' } });

  const showButtons = getToggleButtons('show');
  expect(showButtons.length).toBeGreaterThan(indexInForm);
  const toggle = showButtons[indexInForm] as HTMLButtonElement;
  expect(toggle.type).toBe('button');
  expect(toggle.className).toMatch(/\bsize-tap\b/);
  expect(toggle.getAttribute('aria-pressed')).toBe('false');
  expect(toggle.querySelector('svg')?.getAttribute('class')).toContain('lucide-eye-off');
  expect(input.type).toBe('password');

  fireEvent.click(toggle);
  expect(input.type).toBe('text');
  const hideToggle = getToggleButtons('hide')[0] as HTMLButtonElement;
  expect(hideToggle.getAttribute('aria-pressed')).toBe('true');
  expect(hideToggle.querySelector('svg')?.getAttribute('class')).toContain('lucide-eye');
  expect(hideToggle.querySelector('svg')?.getAttribute('class')).not.toContain('lucide-eye-off');

  // Clearing the input removes the toggle button and masks the input again.
  fireEvent.change(input, { target: { value: '' } });
  expect(input.type).toBe('password');
  expect(getToggleButtons('show')).toHaveLength(0);
  expect(getToggleButtons('hide')).toHaveLength(0);

  // Typing again starts masked by default.
  fireEvent.change(input, { target: { value: 's' } });
  expect(input.type).toBe('password');
  expect(getToggleButtons('show')).toHaveLength(1);
}

describe('Password visibility toggle across all password forms (#768)', () => {
  it('LoginForm password field shows/hides only when non-empty and keeps Forgot link', () => {
    const { container } = render(<LoginForm />);
    fireEvent.click(screen.getByRole('button', { name: dict['auth.login.switchToPassword'] }));

    const input = document.getElementById('password') as HTMLInputElement;
    assertPasswordFieldToggle(input);

    expect(screen.getByRole('link', { name: dict['auth.login.forgotShort'] })).toBeTruthy();
    expect(countPaletteClasses(container.innerHTML)).toBe(0);
  });

  it('SignUpForm toggles password and repeat-password independently only when entered', () => {
    render(<SignUpForm />);
    const pw = document.getElementById('password') as HTMLInputElement;
    const repeat = document.getElementById('repeat-password') as HTMLInputElement;

    expect(getToggleButtons('show')).toHaveLength(0);

    fireEvent.change(pw, { target: { value: 'secret1' } });
    fireEvent.change(repeat, { target: { value: 'secret1' } });
    const btns = getToggleButtons('show');
    expect(btns).toHaveLength(2);

    fireEvent.click(btns[0]);
    expect(pw.type).toBe('text');
    expect(repeat.type).toBe('password');
    expect(getToggleButtons('hide')).toHaveLength(1);
    expect(getToggleButtons('show')).toHaveLength(1);

    fireEvent.change(pw, { target: { value: '' } });
    expect(pw.type).toBe('password');
    expect(getToggleButtons('hide')).toHaveLength(0);
    expect(getToggleButtons('show')).toHaveLength(1);
  });

  it('FinishRegistrationForm password and confirm-password fields toggle only when entered', async () => {
    render(<FinishRegistrationForm />);
    const pw = (await screen.findByLabelText(dict['field.password'])) as HTMLInputElement;
    const confirm = screen.getByLabelText(dict['field.confirmPasswordShort']) as HTMLInputElement;

    assertPasswordFieldToggle(pw);
    fireEvent.change(pw, { target: { value: '' } });
    assertPasswordFieldToggle(confirm);
  });

  it('UpdatePasswordPage new and confirm fields toggle independently only when entered', () => {
    render(<UpdatePasswordPage />);
    const pw = document.getElementById('password') as HTMLInputElement;
    const confirm = document.getElementById('confirmPassword') as HTMLInputElement;

    expect(getToggleButtons('show')).toHaveLength(0);
    fireEvent.change(pw, { target: { value: 'abc' } });
    expect(getToggleButtons('show')).toHaveLength(1);
    fireEvent.click(getToggleButtons('show')[0]);
    expect(pw.type).toBe('text');
    expect(confirm.type).toBe('password');

    fireEvent.change(confirm, { target: { value: 'abc' } });
    expect(getToggleButtons('show')).toHaveLength(1);
    expect(getToggleButtons('hide')).toHaveLength(1);
  });

  it('UpdatePasswordForm password field toggles only when entered', () => {
    render(<UpdatePasswordForm />);
    const pw = document.getElementById('password') as HTMLInputElement;
    assertPasswordFieldToggle(pw);
  });

  it('SecuritySettings new and confirm password fields hide the toggle when empty and show it once entered', () => {
    render(<SecuritySettings user={{ id: 'u1', email: 'a@b.c' } as User} />);
    const newPw = document.getElementById('security-new-password') as HTMLInputElement;
    const confirmPw = document.getElementById('security-confirm-password') as HTMLInputElement;

    expect(getToggleButtons('show')).toHaveLength(0);
    fireEvent.change(newPw, { target: { value: 'x' } });
    expect(getToggleButtons('show')).toHaveLength(1);

    fireEvent.change(confirmPw, { target: { value: 'x' } });
    expect(getToggleButtons('show')).toHaveLength(2);
    fireEvent.click(getToggleButtons('show')[0]);
    expect(newPw.type).toBe('text');
    expect(confirmPw.type).toBe('password');
  });
});
