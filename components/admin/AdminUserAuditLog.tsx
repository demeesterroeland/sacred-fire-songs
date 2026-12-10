'use client';

import { History } from 'lucide-react';
import { useLocale } from '@/context/LocaleContext';
import { LOCALE_DATE_TAGS } from '@/lib/i18n';
import type { AdminAuditEntry } from '@/lib/admin/types';
import { isUserRole } from '@/lib/users/roleBadge';

/** Story 3.6.4 (#277): role changes (and later suspensions) of one user, newest first. */
export default function AdminUserAuditLog({ entries }: { entries: AdminAuditEntry[] }) {
  const { t, locale } = useLocale();

  const roleLabel = (value: unknown) =>
    isUserRole(value) ? t(`admin.role.${value}`) : t('admin.audit.unknownRole');

  const describe = (entry: AdminAuditEntry) => {
    const actor = entry.actor_name ?? t('admin.audit.unknownActor');
    if (entry.action === 'role_changed') {
      return t('admin.audit.roleChanged', {
        actor,
        from: roleLabel(entry.details.old_role),
        to: roleLabel(entry.details.new_role),
      });
    }
    if (entry.action === 'user_suspended') {
      const reason = typeof entry.details.reason === 'string' ? entry.details.reason : '';
      return t('admin.audit.userSuspended', { actor, reason });
    }
    if (entry.action === 'user_reactivated') return t('admin.audit.userReactivated', { actor });
    if (entry.action === 'otp_regenerated') return t('admin.audit.otpRegenerated', { actor });
    if (entry.action === 'user_invite_resent') return t('admin.audit.inviteResent', { actor });
    if (entry.action === 'singer_invitation_address_viewed') return t('admin.audit.singerAddressViewed', { actor });
    if (entry.action === 'account_deletion_requested') return t('admin.audit.deletionRequested', { actor });
    if (entry.action === 'account_deletion_cancelled') return t('admin.audit.deletionCancelled', { actor });
    if (entry.action === 'access_token_revoked') {
      const name = typeof entry.details.name === 'string' ? entry.details.name : '';
      return t('admin.audit.accessTokenRevoked', { actor, name });
    }
    // Unknown actions never show their raw identifier (no untranslated UX strings).
    return t('admin.audit.other', { actor });
  };

  return (
    <section aria-labelledby="admin-audit-title">
      <p id="admin-audit-title" className="text-caption font-semibold text-fg-muted mb-4">
        {t('admin.audit.title')}
      </p>
      <div className="rounded-panel border border-line bg-surface overflow-hidden">
        {entries.length === 0 ? (
          <div className="p-6 py-10 text-center text-fg-subtle">
            <History className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-meta font-medium">{t('admin.audit.empty')}</p>
          </div>
        ) : (
          <ol className="divide-y divide-line">
            {entries.map((entry) => (
              <li key={entry.id} className="px-6 py-3.5">
                <p className="text-meta font-semibold text-fg">{describe(entry)}</p>
                <p className="text-caption text-fg-muted">
                  <time dateTime={entry.created_at}>
                    {new Date(entry.created_at).toLocaleString(LOCALE_DATE_TAGS[locale], {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
