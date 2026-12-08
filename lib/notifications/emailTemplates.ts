/**
 * Auth e-mail templates in the UX v3 layout (Story 6.2.27, #632).
 *
 * The HTML files in `docs/design/emails/` are generated from this list (`npm run emails:build`)
 * and wired in `supabase/config.toml`; a unit test fails when a file differs from the generator.
 * Copy is English: the auth server renders one template for every user (translating it is a
 * follow-up story). `{{ … }}` are Go-template variables filled in by the auth server.
 */
import { tWithLocale } from '@/lib/i18n';
import { buildAccountDeletionEmail } from '@/lib/notifications/accountDeletionEmail';
import { buildRecordingSharedEmail } from '@/lib/notifications/email';
import { buildSingerInviteEmail } from '@/lib/notifications/singerInviteEmail';
import { EMAIL_WORDMARK, renderEmailLayout, type EmailLayoutInput } from '@/lib/notifications/emailLayout';

export interface AuthEmailTemplate {
  /** File name in `docs/design/emails/`. */
  file: string;
  /** Section of `supabase/config.toml` that points at the file. */
  configSection: string;
  subject: string;
  /** Notices are wired but stay `enabled = false` until a story turns them on. */
  notice?: boolean;
  input: EmailLayoutInput;
}

const FALLBACK = tWithLocale('en', 'email.fallbackLink');
const URL_VAR = '{{ .ConfirmationURL }}';
const SITE_VAR = '{{ .SiteURL }}';
/**
 * Invites are created server-side (admin API, no PKCE verifier), so `{{ .ConfirmationURL }}` would end
 * in a `#access_token=` fragment, which the PKCE browser client refuses ("Not a valid PKCE flow url.").
 * The link goes through `/auth/confirm`, which verifies the token hash on the server and sets the session.
 * The other links are created by the browser client (PKCE), so their `{{ .ConfirmationURL }}` ends in `?code=`.
 */
export const INVITE_URL_VAR = `${SITE_VAR}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/auth/finish-registration`;

const base = { lang: 'en', wordmark: EMAIL_WORDMARK } as const;

export const AUTH_EMAIL_TEMPLATES: AuthEmailTemplate[] = [
  {
    file: 'signup-confirm.html',
    configSection: 'auth.email.template.confirmation',
    subject: 'Confirm your e-mail address',
    input: {
      ...base,
      title: 'Confirm your e-mail address',
      paragraphs: ['Welcome to Sacred Fire Songs. Confirm your e-mail address to finish creating your account.'],
      cta: { label: 'Confirm e-mail address', url: URL_VAR, fallbackLabel: FALLBACK },
      footer: [{ text: 'If you did not create an account, you can ignore this e-mail.' }],
    },
  },
  {
    file: 'invite.html',
    configSection: 'auth.email.template.invite',
    subject: 'You are invited to Sacred Fire Songs',
    input: {
      ...base,
      title: 'You are invited',
      paragraphs: [
        'You have been invited to join Sacred Fire Songs.',
        'Accept the invitation to choose your password and start singing along.',
      ],
      cta: { label: 'Accept the invitation', url: INVITE_URL_VAR, fallbackLabel: FALLBACK },
      footer: [{ text: 'If you were not expecting this invitation, you can ignore this e-mail.' }],
    },
  },
  {
    file: 'magic-link.html',
    configSection: 'auth.email.template.magic_link',
    subject: 'Your sign-in link',
    input: {
      ...base,
      title: 'Sign in to Sacred Fire Songs',
      paragraphs: ['Use the button below to sign in. The link works once and expires shortly.'],
      cta: { label: 'Sign in', url: URL_VAR, fallbackLabel: FALLBACK },
      footer: [{ text: 'If you did not ask for this link, you can safely ignore this e-mail.' }],
    },
  },
  {
    file: 'password-reset.html',
    configSection: 'auth.email.template.recovery',
    subject: 'Reset your password',
    input: {
      ...base,
      title: 'Reset your password',
      paragraphs: ['We received a request to reset the password of your Sacred Fire Songs account.'],
      cta: { label: 'Choose a new password', url: URL_VAR, fallbackLabel: FALLBACK },
      footer: [{ text: 'If you did not ask for this, you can ignore this e-mail. Your password stays the same.' }],
    },
  },
  {
    file: 'change-email.html',
    configSection: 'auth.email.template.email_change',
    subject: 'Confirm your new e-mail address',
    input: {
      ...base,
      title: 'Confirm your e-mail address change',
      paragraphs: ['You asked to change the e-mail address of your account from {{ .Email }} to {{ .NewEmail }}.'],
      cta: { label: 'Confirm new e-mail address', url: URL_VAR, fallbackLabel: FALLBACK },
      footer: [{ text: 'If you did not ask for this change, you can ignore this e-mail.' }],
    },
  },
  {
    file: 'reauthentication.html',
    configSection: 'auth.email.template.reauthentication',
    subject: 'Your confirmation code',
    input: {
      ...base,
      title: 'Confirm it is you',
      paragraphs: ['Enter this code to confirm your identity:'],
      code: '{{ .Token }}',
      footer: [{ text: 'If you did not ask for this code, you can ignore this e-mail. Never share the code with anyone.' }],
    },
  },
  {
    file: 'password-changed.html',
    configSection: 'auth.email.notification.password_changed',
    subject: 'Your password was changed',
    notice: true,
    input: {
      ...base,
      title: 'Your password was changed',
      paragraphs: [
        'The password of your Sacred Fire Songs account {{ .Email }} was changed.',
        'If you made this change, you do not need to do anything. If you did not make this change, reset your password now and tell the administrator of this site.',
      ],
      cta: { label: 'Open Sacred Fire Songs', url: SITE_VAR, fallbackLabel: FALLBACK },
      footer: [{ text: 'This is a security notice. It does not contain a sign-in link.' }],
    },
  },
  {
    file: 'email-changed.html',
    configSection: 'auth.email.notification.email_changed',
    subject: 'Your e-mail address was changed',
    notice: true,
    input: {
      ...base,
      title: 'Your e-mail address was changed',
      paragraphs: [
        'The e-mail address of your Sacred Fire Songs account was changed from {{ .OldEmail }} to {{ .Email }}.',
        'If you made this change, you do not need to do anything. If you did not make this change, contact the administrator of this site right away.',
      ],
      cta: { label: 'Open Sacred Fire Songs', url: SITE_VAR, fallbackLabel: FALLBACK },
      footer: [{ text: 'This is a security notice. It does not contain a sign-in link.' }],
    },
  },
];

/**
 * `content_path` as written in `supabase/config.toml`. The Supabase CLI resolves
 * `[auth.email.template.*]` paths from the project root but `[auth.email.notification.*]`
 * paths from the `supabase/` directory.
 */
export function configContentPath(t: AuthEmailTemplate): string {
  return `${t.configSection.startsWith('auth.email.notification.') ? '..' : '.'}/docs/design/emails/${t.file}`;
}

export function renderTemplate(t: AuthEmailTemplate): string {
  return renderEmailLayout(t.input);
}

/** Design reference for the in-app notification: English sample copy, `{{ … }}` link placeholders. */
export const RECORDING_SHARED_REFERENCE = buildRecordingSharedEmail(
  {
    actorName: 'Maria',
    songTitle: 'Danza del Cielo',
    recordingName: 'Take 2',
    recipientName: 'Ana',
    link: '{{ link }}',
    settingsLink: '{{ settingsLink }}',
  },
  'en',
).html;

/** Design reference for the invitation of a credited singer (Story 3.6.7, #674): English sample copy. */
export const SINGER_INVITE_REFERENCE = buildSingerInviteEmail(
  { ownerName: 'Maria', songTitle: 'Danza del Cielo', signUpLink: '{{ signUpLink }}' },
  'en',
).html;

const deletionReference = (byMember: boolean) =>
  buildAccountDeletionEmail(
    {
      byMember,
      deleteAfter: '2026-12-22T12:00:00Z',
      operator: { name: '{{ operatorName }}', email: '{{ operatorEmail }}' },
      keepLink: byMember ? '{{ keepLink }}' : null,
    },
    'en',
  ).html;

/** Design references, by file, for the e-mail about the deletion of an account (Story 3.6.14, #912): sample date. */
export const ACCOUNT_DELETION_REFERENCES = {
  'account-deletion.html': deletionReference(true),
  'account-deletion-by-admin.html': deletionReference(false),
} as const;
