import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EMAIL_COLORS } from '@/lib/design/emailTokens';
import { contrastRatio, parseCssBlock } from '@/lib/design/tokens';
import { ACCOUNT_DELETION_REFERENCES, AUTH_EMAIL_TEMPLATES, configContentPath, RECORDING_SHARED_REFERENCE, SINGER_INVITE_REFERENCE, renderTemplate } from '@/lib/notifications/emailTemplates';
import { buildAccountDeletionEmail } from '@/lib/notifications/accountDeletionEmail';
import { buildRecordingSharedEmail } from '@/lib/notifications/email';
import { buildSingerInviteEmail } from '@/lib/notifications/singerInviteEmail';
import { SUPPORTED_LOCALES } from '@/lib/i18n';

/**
 * Story 6.2.27 (#632): every e-mail uses the one UX v3 layout and only token colours.
 * The files in docs/design/emails/ are generated from `lib/notifications/emailTemplates.ts`
 * (`npm run emails:build`); this test fails when a file drifts from the generator.
 */
const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');
const sober = read('app/styles/sober.css');
const light = parseCssBlock(sober, ':root[data-style="sober"]');

const TOKEN_HEX = new Set(Object.values(EMAIL_COLORS).map((c) => c.toLowerCase()));
const hexes = (html: string) => (html.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi) ?? []).map((h) => h.toLowerCase());
const button = (html: string) => html.match(/<!-- primary-button -->[\s\S]*?<!-- \/primary-button -->/)?.[0] ?? '';
const fallback = (html: string) => html.match(/<!-- fallback-link -->[\s\S]*?<!-- \/fallback-link -->/)?.[0] ?? '';

const allMails: Array<{ name: string; html: string }> = [
  ...AUTH_EMAIL_TEMPLATES.map((t) => ({ name: t.file, html: read(`docs/design/emails/${t.file}`) })),
  { name: 'recording-shared.html', html: read('docs/design/emails/recording-shared.html') },
  { name: 'singer-invite.html', html: read('docs/design/emails/singer-invite.html') },
  { name: 'buildSingerInviteEmail', html: buildSingerInviteEmail({ ownerName: 'Bart', songTitle: 'Song', signUpLink: 'https://x.example/auth/sign-up' }, 'en').html },
  ...['https://x.example/auth/keep-account?account=a&token=b', null].map((keepLink) => ({
    name: `buildAccountDeletionEmail ${keepLink ? 'with' : 'without'} button`,
    html: buildAccountDeletionEmail(
      { byMember: !!keepLink, deleteAfter: '2026-12-22T10:00:00Z', operator: { name: 'Circle', email: 'help@example.org' }, keepLink },
      'en',
    ).html,
  })),
  {
    name: 'buildRecordingSharedEmail',
    html: buildRecordingSharedEmail(
      { actorName: 'Maria', songTitle: 'Song', recordingName: 'Take', recipientName: 'Ana', link: 'https://x.example/a', settingsLink: 'https://x.example/s' },
      'en',
    ).html,
  },
];

describe('e-mail colour constants', () => {
  it('equal the UX v3 light tokens in app/styles/sober.css', () => {
    expect(EMAIL_COLORS.bg).toBe(light['--bg']);
    expect(EMAIL_COLORS.surface).toBe(light['--surface']);
    expect(EMAIL_COLORS.line).toBe(light['--line']);
    expect(EMAIL_COLORS.text).toBe(light['--text']);
    expect(EMAIL_COLORS.textMuted).toBe(light['--text-muted']);
    expect(EMAIL_COLORS.accent).toBe(light['--accent']);
    expect(EMAIL_COLORS.accentInk).toBe(light['--accent-ink']);
  });

  it('keep text readable (4.5:1) on the surfaces it sits on', () => {
    for (const fg of [EMAIL_COLORS.text, EMAIL_COLORS.textMuted]) {
      expect(contrastRatio(fg, EMAIL_COLORS.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(fg, EMAIL_COLORS.surface)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(EMAIL_COLORS.accentInk, EMAIL_COLORS.accent)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('every e-mail follows the shared UX v3 layout', () => {
  it.each(allMails)('$name: token colours only, no gradient/shadow/flex/emoji, text >= 12px', ({ html }) => {
    for (const h of hexes(html)) expect(TOKEN_HEX.has(h), h).toBe(true);
    expect(html).not.toMatch(/gradient|box-shadow|text-shadow|display\s*:\s*flex|rgba?\(/i);
    expect(html).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(html).not.toMatch(/<script|<link|<img|@import|url\(/i);
    for (const m of html.matchAll(/font-size\s*:\s*(\d+(?:\.\d+)?)px/gi)) expect(Number(m[1])).toBeGreaterThanOrEqual(12);
  });

  it.each(allMails)('$name: wordmark header, body, muted footer, table layout', ({ html }) => {
    expect(html).toContain('<!-- header -->');
    expect(html).toContain('<!-- body -->');
    expect(html).toContain('<!-- footer -->');
    expect(html).toContain('Sacred Fire Songs');
    expect(html).toMatch(/<table role="presentation"/);
  });

  it.each(allMails)('$name: accent colour appears on the primary button only', ({ html }) => {
    const rest = html.replace(button(html), '');
    expect(hexes(rest)).not.toContain(EMAIL_COLORS.accent.toLowerCase());
    expect(hexes(rest)).not.toContain(EMAIL_COLORS.accentInk.toLowerCase());
  });

  it.each(allMails)('$name: a button is followed by the action URL as a plain-text link', ({ html }) => {
    const btn = button(html);
    if (!btn) return; // re-authentication shows a code, no link
    const href = btn.match(/href="([^"]+)"/)?.[1];
    expect(href).toMatch(/\S/);
    expect(fallback(html)).toContain(`>${href}</a>`);
  });

  it('wordmark text is not an emoji logo and files are generated from the layout code', () => {
    for (const t of AUTH_EMAIL_TEMPLATES) {
      expect(read(`docs/design/emails/${t.file}`), t.file).toBe(renderTemplate(t));
    }
    expect(read('docs/design/emails/recording-shared.html')).toBe(RECORDING_SHARED_REFERENCE);
    expect(read('docs/design/emails/singer-invite.html')).toBe(SINGER_INVITE_REFERENCE);
  });

  it('has a reference of the e-mail about the deletion of an account, with the button and without', () => {
    for (const [file, hasButton] of [['account-deletion.html', true], ['account-deletion-by-admin.html', false]] as const) {
      expect(existsSync(join(root, 'docs/design/emails', file)), file).toBe(true);
      const html = read(`docs/design/emails/${file}`);
      expect(html).toBe(ACCOUNT_DELETION_REFERENCES[file]);
      expect(button(html).includes('href="{{ keepLink }}"')).toBe(hasButton);
    }
  });
});

describe('auth e-mail templates', () => {
  const byFile = (file: string) => AUTH_EMAIL_TEMPLATES.find((t) => t.file === file)!;
  const html = (file: string) => read(`docs/design/emails/${file}`);

  it('covers the 8 auth e-mail types, each with a file in docs/design/emails', () => {
    expect(AUTH_EMAIL_TEMPLATES.map((t) => t.configSection).sort()).toEqual(
      [
        'auth.email.notification.email_changed',
        'auth.email.notification.password_changed',
        'auth.email.template.confirmation',
        'auth.email.template.email_change',
        'auth.email.template.invite',
        'auth.email.template.magic_link',
        'auth.email.template.reauthentication',
        'auth.email.template.recovery',
      ].sort(),
    );
    for (const t of AUTH_EMAIL_TEMPLATES) expect(existsSync(join(root, 'docs/design/emails', t.file)), t.file).toBe(true);
  });

  it.each(['signup-confirm.html', 'magic-link.html', 'password-reset.html', 'change-email.html'])(
    '%s keeps {{ .ConfirmationURL }} once in the button and once in the fallback link',
    (file) => {
      const page = html(file);
      expect(button(page).match(/\{\{ \.ConfirmationURL \}\}/g)).toHaveLength(1);
      expect(fallback(page)).toContain('>{{ .ConfirmationURL }}</a>');
    },
  );

  // The admin invite is created server-side (no PKCE verifier), so `{{ .ConfirmationURL }}` would end in a
  // `#access_token=` fragment that the PKCE browser client rejects. The link goes through /auth/confirm instead.
  const INVITE_URL =
    '{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&amp;type=invite&amp;next=/auth/finish-registration';

  it('invite links to /auth/confirm with the token hash (not the implicit-flow confirmation URL)', () => {
    const page = html('invite.html');
    expect(page).not.toContain('ConfirmationURL');
    expect(button(page)).toContain(`href="${INVITE_URL}"`);
    expect(fallback(page)).toContain(`href="${INVITE_URL}"`);
    expect(fallback(page)).toContain(`>${INVITE_URL}</a>`);
  });

  it('re-authentication shows {{ .Token }} as a large code and has no link', () => {
    const page = html('reauthentication.html');
    expect(page).toMatch(/font-size:\s*(2[8-9]|[3-9]\d)px[^>]*>\s*\{\{ \.Token \}\}/);
    expect(page).not.toContain('<a ');
  });

  it.each(['password-changed.html', 'email-changed.html'])('%s has no sign-in link and says what to do', (file) => {
    const page = html(file);
    expect(page).not.toMatch(/ConfirmationURL|TokenHash|\.Token\b|verify/);
    expect(page.toLowerCase()).toContain('did not');
    expect(byFile(file).configSection).toContain('notification');
  });

  it('password-changed names the account e-mail; email-changed names old and new', () => {
    expect(html('password-changed.html')).toContain('{{ .Email }}');
    expect(html('email-changed.html')).toContain('{{ .OldEmail }}');
    expect(html('email-changed.html')).toContain('{{ .Email }}');
    // Notices get .Email (the new address) and .OldEmail; .NewEmail is empty there.
    expect(html('email-changed.html')).not.toContain('{{ .NewEmail }}');
  });

  it('keeps self-hosters generic: no concrete host names or e-mail addresses', () => {
    for (const t of AUTH_EMAIL_TEMPLATES) {
      const page = html(t.file);
      expect(page, t.file).not.toMatch(/https?:\/\/(?!\{\{)/);
      expect(page, t.file).not.toMatch(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i);
    }
  });
});

describe('supabase/config.toml wiring', () => {
  const lines = read('supabase/config.toml')
    .split('\n')
    .map((l) => l.replace(/\s+#.*$/, ''))
    .filter((l) => !l.trim().startsWith('#'));
  function section(name: string): string {
    const start = lines.findIndex((l) => l.trim() === `[${name}]`);
    if (start === -1) return '';
    const rest = lines.slice(start + 1);
    const end = rest.findIndex((l) => /^\s*\[/.test(l));
    return (end === -1 ? rest : rest.slice(0, end)).join('\n');
  }

  it.each(AUTH_EMAIL_TEMPLATES.map((t) => [t.configSection, t] as const))('wires [%s] to its template file', (name, t) => {
    const body = section(name);
    expect(body).toContain(`content_path = "${configContentPath(t)}"`);
    expect(body).toMatch(/^subject\s*=\s*".+"$/m);
  });

  it('keeps the password-changed and e-mail-changed notices off until a story turns them on', () => {
    expect(section('auth.email.notification.password_changed')).toMatch(/^enabled\s*=\s*false$/m);
    expect(section('auth.email.notification.email_changed')).toMatch(/^enabled\s*=\s*false$/m);
  });
});

describe('recording-shared e-mail copy', () => {
  it.each(SUPPORTED_LOCALES)('renders in %s from messages and uses the shared layout', (locale) => {
    const mail = buildRecordingSharedEmail(
      { actorName: 'Maria', songTitle: 'Song', recordingName: 'Take', recipientName: 'Ana', link: 'https://x.example/a', settingsLink: 'https://x.example/s' },
      locale,
    );
    expect(mail.html).toContain(`<html lang="${locale}"`);
    expect(mail.html).toContain('<!-- primary-button -->');
    expect(fallback(mail.html)).toContain('>https://x.example/a</a>');
    expect(mail.text).toContain('https://x.example/a');
  });

  it('shares its layout blocks with the design reference file', () => {
    const strip = (h: string) => h.replace(/>[^<]+</g, '><');
    const ref = read('docs/design/emails/recording-shared.html');
    const live = buildRecordingSharedEmail(
      { actorName: 'Maria', songTitle: 'Song', recordingName: 'Take', recipientName: 'Ana', link: 'https://x.example/a', settingsLink: 'https://x.example/s' },
      'en',
    ).html;
    const shape = (h: string) => strip(h).replace(/href="[^"]*"/g, 'href=""').replace(/<title><\/title>/, '');
    expect(shape(live)).toBe(shape(ref));
  });
});
