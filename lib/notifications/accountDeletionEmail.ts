/**
 * Story 3.6.14 (#912): the e-mail to a person whose account was blocked and will be deleted. They can no longer sign
 * in, so this is where they read until when it can be stopped, and how: with the button when they asked for it
 * themselves, otherwise by an admin. A pure builder; the server action sends it.
 * It never names the admin who asked for the deletion.
 */
import { LOCALE_DATE_TAGS, tWithLocale, type Locale } from '@/lib/i18n';
import type { Operator } from '@/lib/legal/operator';
import type { EmailContent } from '@/lib/notifications/email';
import { EMAIL_WORDMARK, renderEmailLayout } from '@/lib/notifications/emailLayout';

export interface AccountDeletionEmailInput {
  /** The person asked for it themselves; otherwise an admin did. */
  byMember: boolean;
  deleteAfter: string;
  operator: Operator;
  /** Opens the page where the person keeps the account; null when only an admin can undo it. */
  keepLink: string | null;
}

export function buildAccountDeletionEmail({ byMember, deleteAfter, operator, keepLink }: AccountDeletionEmailInput, locale: Locale): EmailContent {
  const date = new Date(deleteAfter).toLocaleDateString(LOCALE_DATE_TAGS[locale], {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const subject = tWithLocale(locale, 'email.accountDeletion.subject');
  const paragraphs = [
    tWithLocale(locale, byMember ? 'email.accountDeletion.byMember' : 'email.accountDeletion.byAdmin', { date }),
    tWithLocale(locale, keepLink ? 'email.accountDeletion.undoButton' : 'email.accountDeletion.undo', { date }),
    ...(operator.email
      ? [tWithLocale(locale, 'email.accountDeletion.contact', { contact: [operator.name, operator.email].filter(Boolean).join(', ') })]
      : []),
    tWithLocale(locale, 'deletion.member.keeps'),
    tWithLocale(locale, 'deletion.member.removes'),
  ];
  const keepLabel = tWithLocale(locale, 'email.accountDeletion.keep');
  const footer = tWithLocale(locale, 'email.accountDeletion.footer');

  return {
    subject,
    text: [...paragraphs.flatMap((p) => [p, '']), ...(keepLink ? [`${keepLabel}: ${keepLink}`, ''] : []), '—', footer].join('\n'),
    html: renderEmailLayout({
      lang: locale,
      wordmark: EMAIL_WORDMARK,
      title: subject,
      paragraphs,
      cta: keepLink ? { label: keepLabel, url: keepLink, fallbackLabel: tWithLocale(locale, 'email.fallbackLink') } : undefined,
      footer: [{ text: footer }],
    }),
  };
}
