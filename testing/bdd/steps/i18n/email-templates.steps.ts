// Story 6.2.27 (#632) — testing/bdd/features/ux-v3-email-templates.feature (@unit scenarios)
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EMAIL_COLORS } from '../../../../lib/design/emailTokens';
import { contrastRatio } from '../../../../lib/design/tokens';
import { AUTH_EMAIL_TEMPLATES, configContentPath, renderTemplate } from '../../../../lib/notifications/emailTemplates';
import { buildRecordingSharedEmail } from '../../../../lib/notifications/email';
import { DICTIONARIES, tWithLocale, type Locale } from '../../../../lib/i18n';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');
const SAMPLE = { actorName: 'Maria', songTitle: 'Song', recordingName: 'Take', recipientName: 'Ana', link: 'https://songs.example/a', settingsLink: 'https://songs.example/s' };
const TOKEN_HEX = new Set(Object.values(EMAIL_COLORS));
const block = (html: string, name: string) => html.match(new RegExp(`<!-- ${name} -->[\\s\\S]*?<!-- /${name} -->`))?.[0] ?? '';
const hexes = (html: string) => (html.match(/#[0-9a-f]{6}\b/gi) ?? []).map((h) => h.toLowerCase());

const mails = new WeakMap<object, Array<{ name: string; html: string }>>();
const locales = new WeakMap<object, Locale>();
const all = (w: object) => mails.get(w)!;
const file = (name: string) => read(`docs/design/emails/${name}`);

Given('all e-mails of the app', function (this: object) {
  mails.set(this, [
    ...AUTH_EMAIL_TEMPLATES.map((t) => ({ name: t.file, html: file(t.file) })),
    { name: 'recording-shared.html', html: file('recording-shared.html') },
    { name: 'buildRecordingSharedEmail', html: buildRecordingSharedEmail(SAMPLE, 'en').html },
  ]);
});

Then('each uses the shared layout: wordmark header, body text, a muted footer', function (this: object) {
  for (const { name, html } of all(this)) {
    for (const part of ['<!-- header -->', '<!-- body -->', '<!-- footer -->', 'Sacred Fire Songs']) assert.ok(html.includes(part), `${name}: ${part}`);
  }
});
Then('no e-mail contains gradients, glow or box shadows, or an emoji logo', function (this: object) {
  for (const { name, html } of all(this)) {
    assert.doesNotMatch(html, /gradient|box-shadow|text-shadow|rgba?\(/i, name);
    assert.doesNotMatch(html, /\p{Extended_Pictographic}/u, name);
  }
});
Then('every colour is one of the UX v3 token hex values', function (this: object) {
  for (const { name, html } of all(this)) for (const h of hexes(html)) assert.ok(TOKEN_HEX.has(h as never), `${name}: ${h}`);
});
Then('the accent colour appears only on the primary button', function (this: object) {
  for (const { name, html } of all(this)) {
    const rest = html.replace(block(html, 'primary-button'), '');
    assert.ok(!hexes(rest).includes(EMAIL_COLORS.accent), name);
  }
});
Then('no text is smaller than 12 px', function (this: object) {
  for (const { name, html } of all(this)) {
    for (const m of html.matchAll(/font-size\s*:\s*(\d+)px/gi)) assert.ok(Number(m[1]) >= 12, `${name}: ${m[1]}px`);
  }
});
Then('body and footer text reach at least 4.5:1 contrast on their background', function () {
  for (const fg of [EMAIL_COLORS.text, EMAIL_COLORS.textMuted]) {
    assert.ok(contrastRatio(fg, EMAIL_COLORS.bg) >= 4.5);
    assert.ok(contrastRatio(fg, EMAIL_COLORS.surface) >= 4.5);
  }
});
Then('the action URL is also shown as a plain-text link below each button', function (this: object) {
  for (const { name, html } of all(this)) {
    const href = block(html, 'primary-button').match(/href="([^"]+)"/)?.[1];
    if (!href) continue;
    assert.ok(block(html, 'fallback-link').includes(`>${href}</a>`), name);
  }
});

Given(
  'the auth e-mail types confirmation, invite, magic link, recovery, e-mail change, re-authentication, password changed and e-mail changed',
  function () {
    assert.equal(AUTH_EMAIL_TEMPLATES.length, 8);
  },
);
Then('each has a template in {string} that is generated from the layout code', function (dir: string) {
  assert.equal(dir, 'docs/design/emails/');
  for (const t of AUTH_EMAIL_TEMPLATES) assert.equal(file(t.file), renderTemplate(t), t.file);
});
Then('each is wired in {string} with its content_path', function (cfg: string) {
  assert.equal(cfg, 'supabase/config.toml');
  const toml = read('supabase/config.toml');
  for (const t of AUTH_EMAIL_TEMPLATES) {
    assert.ok(toml.includes(`[${t.configSection}]`), t.configSection);
    assert.ok(toml.includes(`content_path = "${configContentPath(t)}"`), t.file);
  }
});
Then('the two security notices stay disabled', function () {
  const toml = read('supabase/config.toml');
  for (const n of ['password_changed', 'email_changed']) {
    assert.match(toml, new RegExp(`\\[auth\\.email\\.notification\\.${n}\\]\\nenabled = false`));
  }
});

Given('the invite template', function (this: object) {
  mails.set(this, [{ name: 'invite.html', html: file('invite.html') }]);
});
Then('it contains {string} in the button and the fallback link', function (this: object, variable: string) {
  const html = all(this)[0].html;
  assert.ok(block(html, 'primary-button').includes(variable));
  assert.ok(block(html, 'fallback-link').includes(variable));
});
Then('it links to {string} and not to {string}', function (this: object, path: string, variable: string) {
  const html = all(this)[0].html;
  assert.ok(block(html, 'primary-button').includes(`{{ .SiteURL }}${path}?`));
  assert.ok(!html.includes(variable));
});
Then('the re-authentication template shows {string} as the code in large text', function (variable: string) {
  assert.match(file('reauthentication.html'), new RegExp(`font-size:\\s*(2[8-9]|[3-9]\\d)px[^>]*>\\s*${variable.replace(/[{}.]/g, '\\$&')}`));
});
Then('the password changed and e-mail changed notices contain no sign-in link', function () {
  for (const n of ['password-changed.html', 'email-changed.html']) assert.doesNotMatch(file(n), /ConfirmationURL|TokenHash|\.Token\b/);
});
Then('each notice tells the member what to do if they did not make the change', function () {
  for (const n of ['password-changed.html', 'email-changed.html']) {
    assert.match(file(n), /If you did not make this change, (reset your password|contact the administrator)/, n);
  }
});
Then('the e-mail changed notice names the old and the new address', function () {
  const html = file('email-changed.html');
  assert.ok(html.includes('{{ .OldEmail }}') && html.includes('{{ .Email }}'));
  assert.ok(!html.includes('{{ .NewEmail }}'));
});

Given('the sign-up, magic link, password reset and change e-mail templates', function (this: object) {
  mails.set(this, ['signup-confirm.html', 'magic-link.html', 'password-reset.html', 'change-email.html'].map((n) => ({ name: n, html: file(n) })));
});
Then('each contains {string} once in the button and once in the fallback link', function (this: object, variable: string) {
  for (const { name, html } of all(this)) {
    assert.equal(block(html, 'primary-button').split(variable).length - 1, 1, name);
    assert.ok(block(html, 'fallback-link').includes(`>${variable}</a>`), name);
  }
});

Given('the recording-shared e-mail is rendered with locale {string}', function (this: object, locale: string) {
  locales.set(this, locale as Locale);
});
Then('the subject, greeting, button, fallback and footer come from the {string} messages', function (this: object, locale: string) {
  const l = locale as Locale;
  const mail = buildRecordingSharedEmail(SAMPLE, l);
  assert.ok(DICTIONARIES[l], locale);
  assert.equal(mail.subject, tWithLocale(l, 'email.recordingShared.subject', { actor: 'Maria', song: 'Song', recording: 'Take' }));
  for (const key of ['email.recordingShared.cta', 'email.fallbackLink', 'email.recordingShared.manage'] as const) {
    assert.ok(mail.html.includes(tWithLocale(l, key).replace(/'/g, '&#39;')), `${locale}: ${key}`);
  }
});
Then('it uses the shared layout', function (this: object) {
  const html = buildRecordingSharedEmail(SAMPLE, locales.get(this) ?? 'en').html;
  assert.ok(html.includes('<!-- primary-button -->') && html.includes('<!-- footer -->'));
});
