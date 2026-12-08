// @vitest-environment jsdom
// Auth pages show translated messages chosen by a code, never text taken from the address or from the provider.
// Unknown values give the default text. The redirects carry a known code only.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { DICTIONARIES, SUPPORTED_LOCALES, tWithLocale } from '@/lib/i18n';
import { authNoticeKey, errorKeyForCode, knownAuthCode, safeEmailParam } from '@/lib/auth/notice';

const dict = DICTIONARIES.en as Record<string, string>;
let query = '';
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ t: (k: string) => dict[k] ?? k }),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(query),
}));
vi.mock('@/lib/supabase/client', () => ({ createClient: () => ({ auth: {} }) }));

import AuthErrorPage from '@/app/auth/error/page';
import UpdatePasswordPage from '@/app/auth/update-password/page';
import ForgotPasswordPage from '@/app/auth/forgot-password/page';
import SignUpSuccessPage from '@/app/auth/sign-up-success/page';
import { LoginForm } from '@/components/login-form';
import { SignUpForm } from '@/components/sign-up-form';

beforeEach(() => {
  query = '';
});
afterEach(cleanup);

const ARBITRARY = 'Zebra crossing text 12345';

describe('authNoticeKey', () => {
  it('is null without a message', () => {
    expect(authNoticeKey(null)).toBeNull();
    expect(authNoticeKey('')).toBeNull();
  });
  it('maps a known code to its key', () => {
    expect(authNoticeKey('login_required')).toBe('auth.notice.loginRequired');
    expect(authNoticeKey('password_change_required')).toBe('auth.notice.passwordChangeRequired');
  });
  it('gives the default key for any other value', () => {
    expect(authNoticeKey(ARBITRARY)).toBe('auth.error.default');
    expect(authNoticeKey('constructor')).toBe('auth.error.default');
    expect(authNoticeKey('__proto__')).toBe('auth.error.default');
  });
});

describe('errorKeyForCode', () => {
  it('maps known codes', () => {
    expect(errorKeyForCode('otp_expired')).toBe('errors.auth.linkExpired');
    expect(errorKeyForCode('missing_params')).toBe('errors.auth.linkInvalid');
  });
  it('gives the default key for unknown or inherited names', () => {
    for (const v of [ARBITRARY, 'constructor', 'toString', '__proto__', '', null, undefined]) {
      expect(errorKeyForCode(v)).toBe('auth.error.default');
    }
  });
});

describe('knownAuthCode', () => {
  it('returns the code of a provider error only when it is a known one', () => {
    expect(knownAuthCode({ code: 'otp_expired', message: ARBITRARY })).toBe('otp_expired');
    expect(knownAuthCode({ code: 'something_new', message: ARBITRARY })).toBeNull();
    expect(knownAuthCode({ message: ARBITRARY })).toBeNull();
    expect(knownAuthCode({ code: 'constructor' })).toBeNull();
    expect(knownAuthCode(null)).toBeNull();
  });
});

describe('safeEmailParam', () => {
  it('keeps an email address and drops anything else', () => {
    expect(safeEmailParam('a@example.org')).toBe('a@example.org');
    expect(safeEmailParam('<b>x</b> hello there')).toBe('');
    expect(safeEmailParam(null)).toBe('');
    expect(safeEmailParam('a'.repeat(300) + '@example.org')).toBe('');
  });
});

describe('the error page', () => {
  it('shows the default text and never the text from the address', () => {
    query = `error=${encodeURIComponent(ARBITRARY)}&message=${encodeURIComponent(ARBITRARY)}&reason=${encodeURIComponent(ARBITRARY)}`;
    const { container } = render(<AuthErrorPage />);
    expect(container.textContent).not.toContain(ARBITRARY);
    expect(screen.getByText(dict['auth.error.default'])).toBeTruthy();
  });
  it('ignores the old error parameter even when a code is known', () => {
    query = `error=${encodeURIComponent(ARBITRARY)}&reason=otp_expired`;
    const { container } = render(<AuthErrorPage />);
    expect(container.textContent).not.toContain(ARBITRARY);
    expect(screen.getByText(dict['errors.auth.linkExpired'])).toBeTruthy();
  });
});

describe('the error page: expired invitation link (Story 3.6.9, #714)', () => {
  it('tells the invitee the link expired and to ask an administrator for a new invitation', () => {
    query = 'reason=otp_expired&flow=invite';
    render(<AuthErrorPage />);
    expect(screen.getByText(dict['auth.error.inviteExpired'])).toBeTruthy();
    expect(dict['auth.error.inviteExpired']).toContain('Ask an administrator to send you a new invitation');
    expect(screen.queryByText(dict['errors.auth.linkExpired'])).toBeNull();
  });
  it('offers a sign-in link, for someone who already joined and clicked the old mail again', () => {
    query = 'reason=otp_expired&flow=invite';
    render(<AuthErrorPage />);
    expect(screen.getByText(dict['auth.error.inviteExpired'])).toBeTruthy();
    expect(dict['auth.error.inviteExpired']).toContain('If you already chose a password, sign in instead.');
    expect(screen.getByRole('link', { name: dict['auth.error.backToLogin'] }).getAttribute('href')).toBe('/auth/login');
  });
  // An already used link gives the same code as an expired one, so every language also says: sign in instead.
  const SIGN_IN_INSTEAD: Record<string, string> = {
    en: 'If you already chose a password, sign in instead.',
    nl: 'Heb je al een wachtwoord gekozen? Log dan gewoon in.',
    es: 'Si ya elegiste una contraseña, inicia sesión.',
    it: 'Se hai già scelto una password, accedi.',
    fr: 'Si vous avez déjà choisi un mot de passe, connectez-vous.',
    pt: 'Se já escolheu uma palavra-passe, inicie sessão.',
    ru: 'Если вы уже выбрали пароль, просто войдите.',
    qu: 'Yaykuna simiykita akllarqankiña chayqa, yaykuy.',
  };
  it.each(SUPPORTED_LOCALES)('%s says to sign in when a password was already chosen', (locale) => {
    expect(tWithLocale(locale, 'auth.error.inviteExpired')).toContain(SIGN_IN_INSTEAD[locale]);
  });
  it('keeps the general sentence for an expired link of any other kind', () => {
    query = 'reason=otp_expired';
    render(<AuthErrorPage />);
    expect(screen.getByText(dict['errors.auth.linkExpired'])).toBeTruthy();
    expect(screen.queryByText(dict['auth.error.inviteExpired'])).toBeNull();
  });
  it.each(['recovery', ARBITRARY, 'constructor', ''])('ignores the flow value %j', (flow) => {
    query = `reason=otp_expired&flow=${encodeURIComponent(flow)}`;
    render(<AuthErrorPage />);
    expect(screen.getByText(dict['errors.auth.linkExpired'])).toBeTruthy();
  });
  it('words only an expired link as an invitation, never another failure', () => {
    query = 'reason=weak_password&flow=invite';
    render(<AuthErrorPage />);
    expect(screen.getByText(dict['errors.auth.weakPassword'])).toBeTruthy();
    expect(screen.queryByText(dict['auth.error.inviteExpired'])).toBeNull();
  });
});

describe.each([
  ['LoginForm', () => <LoginForm />],
  ['SignUpForm', () => <SignUpForm />],
  ['UpdatePassword', () => <UpdatePasswordPage />],
  ['ForgotPassword', () => <ForgotPasswordPage />],
])('%s notice', (_name, mount) => {
  it('does not echo an arbitrary message parameter', () => {
    query = `message=${encodeURIComponent(ARBITRARY)}`;
    const { container } = render(mount());
    expect(container.textContent).not.toContain(ARBITRARY);
    expect(screen.getByText(dict['auth.error.default'])).toBeTruthy();
  });
  it('shows the translated sentence for a known code', () => {
    query = 'message=login_required';
    render(mount());
    expect(screen.getByText(dict['auth.notice.loginRequired'])).toBeTruthy();
  });
  it('shows no notice without the parameter', () => {
    render(mount());
    expect(screen.queryByText(dict['auth.error.default'])).toBeNull();
    expect(screen.queryByText(dict['auth.notice.loginRequired'])).toBeNull();
  });
});

describe('sign-up-success', () => {
  it('shows an email address from the address, but not other text', () => {
    query = `email=${encodeURIComponent(ARBITRARY)}`;
    const { container } = render(<SignUpSuccessPage />);
    expect(container.textContent).not.toContain(ARBITRARY);
    cleanup();
    query = 'email=a%40example.org';
    render(<SignUpSuccessPage />);
    expect(screen.getByText('a@example.org')).toBeTruthy();
  });
  it('asks for no code, because the confirmation e-mail has only a link', () => {
    query = 'email=a%40example.org&next=%2Fsongs';
    render(<SignUpSuccessPage />);
    expect(screen.getByText(dict['auth.signUpSuccess.description'])).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('link', { name: dict['auth.signUpSuccess.returnToLogin'] }).getAttribute('href')).toBe('/auth/login?next=%2Fsongs');
  });
});

describe('redirect routes carry a known code only', () => {
  const PROVIDER_TEXT = 'Provider says: ' + ARBITRARY;
  let exchange: (code: string) => Promise<{ error: unknown }>;
  let verify: () => Promise<{ error: unknown }>;

  beforeEach(() => {
    vi.resetModules();
    exchange = async () => ({ error: { code: 'otp_expired', message: PROVIDER_TEXT } });
    verify = async () => ({ error: { code: 'unheard_of_code', message: PROVIDER_TEXT } });
    vi.doMock('@/lib/supabase/server', () => ({
      createClient: async () => ({
        auth: { exchangeCodeForSession: (c: string) => exchange(c), verifyOtp: () => verify() },
      }),
    }));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'debug').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.doUnmock('@/lib/supabase/server');
    vi.restoreAllMocks();
  });

  const locationOf = (res: Response) => decodeURIComponent(res.headers.get('location') ?? '');

  it('confirm: a failed code exchange redirects with the known code and none of the provider text', async () => {
    const { GET } = await import('@/app/auth/confirm/route');
    const { NextRequest } = await import('next/server');
    const res = await GET(new NextRequest('http://localhost:3000/auth/confirm?code=abc&foo=bar'));
    const loc = locationOf(res);
    expect(loc).toContain('/auth/error?reason=otp_expired');
    expect(loc).not.toContain(ARBITRARY);
    expect(loc).not.toContain('foo');
  });

  it('confirm: an unknown provider code gives a plain error redirect', async () => {
    const { GET } = await import('@/app/auth/confirm/route');
    const { NextRequest } = await import('next/server');
    const res = await GET(new NextRequest('http://localhost:3000/auth/confirm?token_hash=x&type=signup'));
    const loc = locationOf(res);
    expect(new URL(loc, 'http://localhost').pathname).toBe('/auth/error');
    expect(loc).not.toContain(ARBITRARY);
    expect(loc).not.toContain('unheard_of_code');
  });

  it('confirm: no usable parameters redirects with the missing_params code, naming no parameter', async () => {
    const { GET } = await import('@/app/auth/confirm/route');
    const { NextRequest } = await import('next/server');
    const res = await GET(new NextRequest('http://localhost:3000/auth/confirm?secret_param=1&other=2'));
    const loc = locationOf(res);
    expect(loc).toContain('/auth/error?reason=missing_params');
    expect(loc).not.toContain('secret_param');
    expect(loc).not.toContain('other');
  });

  it('callback: a failed exchange redirects with a known code only', async () => {
    const { GET } = await import('@/app/auth/callback/route');
    const res = await GET(new Request('http://localhost:3000/auth/callback?code=abc'));
    const loc = locationOf(res);
    expect(loc).toContain('/auth/error?reason=otp_expired');
    expect(loc).not.toContain(ARBITRARY);
  });

  it('callback: no code redirects to the plain error page', async () => {
    const { GET } = await import('@/app/auth/callback/route');
    const res = await GET(new Request('http://localhost:3000/auth/callback'));
    expect(new URL(locationOf(res), 'http://localhost').search).toBe('');
  });
});

describe('the error page of a sign-up link', () => {
  const signInLink = () => screen.getByRole('link', { name: dict['auth.signInLink'] });

  it('offers sign-in and keeps the page to return to', () => {
    query = `flow=signup&next=${encodeURIComponent('/songs/abc?v=2')}`;
    render(<AuthErrorPage />);
    expect(screen.getByRole('heading', { name: dict['auth.error.signUpTitle'] }).tagName).toBe('H1');
    expect(screen.getByText(dict['auth.error.signUpMayBeConfirmed']).tagName).toBe('P');
    expect(signInLink().getAttribute('href')).toBe('/auth/login?next=%2Fsongs%2Fabc%3Fv%3D2');
  });

  it.each(['', '//evil.example', 'https://evil.example', '/admin/users'])('signs in towards home for next="%s"', (next) => {
    query = `flow=signup&reason=otp_expired&next=${encodeURIComponent(next)}`;
    render(<AuthErrorPage />);
    expect(signInLink().getAttribute('href')).toBe('/auth/login');
  });

  it('keeps the plain page for every other link', () => {
    query = `reason=otp_expired&next=${encodeURIComponent('/songs/abc')}`;
    render(<AuthErrorPage />);
    expect(screen.getByRole('link', { name: dict['auth.error.backToLogin'] }).getAttribute('href')).toBe('/auth/login');
  });
});

describe('sources', () => {
  it.each([
    'app/auth/error/page.tsx',
    'app/auth/confirm/route.ts',
    'app/auth/callback/route.ts',
    'components/login-form.tsx',
    'components/sign-up-form.tsx',
    'app/auth/update-password/page.tsx',
    'app/auth/forgot-password/page.tsx',
    'lib/supabase/proxy.ts',
  ])('%s does not read, print or build address text', (file) => {
    const src = readFileSync(file, 'utf8');
    expect(src).not.toMatch(/searchParams\.get\(['"]error['"]\)/);
    expect(src).not.toMatch(/error=\$\{|error\?\.message|encodeURIComponent\(error\.message\)/);
    expect(src).not.toMatch(/\{message\}/);
    expect(src).not.toMatch(/Please log in to access this page/);
  });
});
