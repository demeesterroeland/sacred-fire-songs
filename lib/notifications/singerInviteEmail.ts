/**
 * Story 3.6.7 (#674): the invitation to a credited singer who has no account. A pure builder in the
 * UX v3 layout; sending and the limits live in `lib/singers/singerInvite.ts`.
 *
 * What it says: who credited the singer (display name) and on which song, why the stranger got the
 * mail, one button to the normal sign-up page and that they can ignore it. What it never says: an
 * e-mail address (not the owner's, not the recipient's), the recording's name or any link to the
 * recording. The owner name and the song title are member input: `safeMailText` cleans and shortens
 * them, the subject contains none of it, and the layout escapes the rest.
 */
import { tWithLocale, type Locale } from '@/lib/i18n';
import { EMAIL_WORDMARK, renderEmailLayout } from '@/lib/notifications/emailLayout';
import { safeMailText } from '@/lib/notifications/safeMailText';
import type { EmailContent } from '@/lib/notifications/email';

export const SINGER_INVITE_OWNER_MAX = 50;
export const SINGER_INVITE_SONG_MAX = 80;

export interface SingerInviteEmailInput {
  /** The owner's display name; an address, nothing or unusable text falls back to neutral wording. */
  ownerName: string | null | undefined;
  songTitle: string | null | undefined;
  /** Absolute link to the sign-up page. */
  signUpLink: string;
}

export function buildSingerInviteEmail(input: SingerInviteEmailInput, locale: Locale): EmailContent {
  const owner = safeMailText(input.ownerName, SINGER_INVITE_OWNER_MAX) ?? tWithLocale(locale, 'email.singerInvite.ownerFallback');
  const song = safeMailText(input.songTitle, SINGER_INVITE_SONG_MAX) ?? tWithLocale(locale, 'email.singerInvite.songFallback');

  const subject = tWithLocale(locale, 'email.singerInvite.subject');
  const title = tWithLocale(locale, 'email.singerInvite.title');
  const greeting = tWithLocale(locale, 'email.singerInvite.greeting');
  const body = tWithLocale(locale, 'email.singerInvite.body', { owner, song });
  const how = tWithLocale(locale, 'email.singerInvite.how');
  const cta = tWithLocale(locale, 'email.singerInvite.cta');
  const footer = tWithLocale(locale, 'email.singerInvite.footer');

  const text = [greeting, '', body, how, '', `${cta}: ${input.signUpLink}`, '', '—', footer].join('\n');
  const html = renderEmailLayout({
    lang: locale,
    wordmark: EMAIL_WORDMARK,
    title,
    paragraphs: [greeting, body, how],
    cta: { label: cta, url: input.signUpLink, fallbackLabel: tWithLocale(locale, 'email.fallbackLink') },
    footer: [{ text: footer }],
  });
  return { subject, text, html };
}
