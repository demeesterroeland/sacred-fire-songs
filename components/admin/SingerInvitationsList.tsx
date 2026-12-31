'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { AppLink as Link } from '@/components/ui/app-link';

import { useLocale } from '@/context/LocaleContext';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import { LOCALE_DATE_TAGS } from '@/lib/i18n';
import { revealSingerInvitation } from '@/lib/actions/singerInvitations';
import {
  INVITATION_FILTERS,
  type InvitationFilter,
  type SingerInvitation,
  type SingerInvitationsPage,
} from '@/lib/admin/singerInvitations';

const PATH = '/admin/singer-invitations';

function href(filter: InvitationFilter, page = 1): string {
  const params = new URLSearchParams();
  if (filter !== 'all') params.set('result', filter);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `${PATH}?${query}` : PATH;
}

const buttonClass =
  'inline-flex min-h-tap shrink-0 items-center justify-center rounded-control border border-line-strong px-4 text-meta font-medium text-fg transition-colors hover:bg-surface-2 disabled:opacity-40';

function InvitationRow({ invitation }: { invitation: SingerInvitation }) {
  const { t, locale } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const [pending, setPending] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [failure, setFailure] = useState<'gone' | 'error' | null>(null);

  const id = useId();
  const address = useRef<HTMLParagraphElement>(null);

  // The button is gone once the address is shown: the focus moves to the address instead of the top of the page.
  useLayoutEffect(() => {
    if (email) address.current?.focus();
  }, [email]);

  const reveal = async () => {
    if (offlineReadOnly) return;
    setPending(true);
    setFailure(null);
    try {
      const result = await revealSingerInvitation(invitation.id);
      if (result.ok) setEmail(result.email);
      else setFailure(result.reason);
    } catch {
      setFailure('error');
    } finally {
      setPending(false);
    }
  };

  return (
    <li data-testid="singer-invitation-row" className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <p ref={address} tabIndex={email ? -1 : undefined} className="text-body font-medium text-fg break-all">
          {email ?? invitation.masked_email}
        </p>
        <p className="text-meta text-fg break-words">
          {t(`admin.singerInvitations.status.${invitation.status}`)}
          {invitation.joined ? ` · ${t('admin.singerInvitations.joined')}` : ''}
        </p>
        <p id={`${id}-song`} className="text-meta text-fg-muted break-words">
          {invitation.song_title ?? t('admin.singerInvitations.noSong')}
          {' · '}
          <time dateTime={invitation.created_at}>
            {new Date(invitation.created_at).toLocaleDateString(LOCALE_DATE_TAGS[locale], { year: 'numeric', month: 'short', day: 'numeric' })}
          </time>
        </p>
        {invitation.inviter_id && (
          <p id={`${id}-inviter`} className="text-meta text-fg-muted break-words">
            <Link href={`/admin/users/${invitation.inviter_id}`} className="underline underline-offset-2 hover:text-fg">
              {t('admin.singerInvitations.invitedBy', { name: invitation.inviter_name ?? '' })}
            </Link>
          </p>
        )}
        {failure && (
          <p role="alert" className="text-meta text-danger">
            {t(failure === 'gone' ? 'admin.singerInvitations.gone' : 'admin.singerInvitations.showFailed')}
          </p>
        )}
      </div>
      {!email && (
        <button
          type="button"
          onClick={reveal}
          disabled={pending || offlineReadOnly}
          title={offlineHint}
          aria-label={`${t('admin.singerInvitations.show')}: ${invitation.masked_email}`}
          aria-describedby={invitation.inviter_id ? `${id}-song ${id}-inviter` : `${id}-song`}
          className={buttonClass}
        >
          {t('admin.singerInvitations.show')}
        </button>
      )}
    </li>
  );
}

/**
 * Story 3.6.13 (#887): read-only list of the singers without an account that members invited. Most of the address
 * is hidden by the database; "Show address" fetches one, and the database records that in the inviter's history.
 * Filter and page live in the address bar.
 */
export default function SingerInvitationsList({
  result,
  filter,
  page,
}: {
  /** Null when the list could not be read. */
  result: SingerInvitationsPage | null;
  filter: InvitationFilter;
  page: number;
}) {
  const { t } = useLocale();

  return (
    <div className="space-y-6">
      <p className="max-w-prose text-body text-fg-muted">{t('admin.singerInvitations.intro')}</p>
      <nav aria-label={t('admin.singerInvitations.filter.label')} className="flex flex-wrap gap-2">
        {INVITATION_FILTERS.map((value) => (
          <Link
            key={value}
            href={href(value)}
            aria-current={value === filter ? 'page' : undefined}
            className={`flex min-h-tap items-center rounded-pill border border-line px-4 text-meta font-medium transition-colors ${
              value === filter ? 'bg-chip-active text-on-chip-active' : 'bg-chip text-on-chip hover:bg-line'
            }`}
          >
            {t(`admin.singerInvitations.filter.${value}`)}
          </Link>
        ))}
      </nav>
      {!result ? (
        <p role="alert" className="rounded-panel border border-line bg-surface p-6 text-body text-danger">
          {t('admin.singerInvitations.loadFailed')}
        </p>
      ) : result.rows.length === 0 ? (
        <p className="rounded-panel border border-line bg-surface p-6 text-body text-fg-muted">{t('admin.singerInvitations.empty')}</p>
      ) : (
        <ul aria-label={t('admin.tab.singerInvitations')} className="divide-y divide-line rounded-panel border border-line bg-surface">
          {result.rows.map((invitation) => (
            <InvitationRow key={invitation.id} invitation={invitation} />
          ))}
        </ul>
      )}
      {(page > 1 || result?.hasNext) && (
        <nav aria-label={t('admin.singerInvitations.pages')} className="flex justify-between gap-3">
          {page > 1 ? <Link href={href(filter, page - 1)} className={buttonClass}>{t('admin.singerInvitations.newer')}</Link> : <span />}
          {result?.hasNext && <Link href={href(filter, page + 1)} className={buttonClass}>{t('admin.singerInvitations.older')}</Link>}
        </nav>
      )}
    </div>
  );
}
