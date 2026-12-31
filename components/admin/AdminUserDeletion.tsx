'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import DeleteAccountDialog from '@/components/account/DeleteAccountDialog';
import { useLocale } from '@/context/LocaleContext';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import { LOCALE_DATE_TAGS } from '@/lib/i18n';
import { cancelAccountDeletionAction } from '@/app/actions/accountDeletion';
import { accountDeletionErrorKey } from '@/lib/admin/accountDeletion';
import type { AdminUserDetails } from '@/lib/admin/types';

interface Props {
  userId: string;
  displayName: string;
  email: string;
  deletion: AdminUserDetails['deletion'];
  /** False on a server without the daily run: deleting is not offered, an undo still is. */
  enabled: boolean;
  isSelf: boolean;
}

/** Delete an account, or see when it will be deleted and undo that (Story 3.6.14, #912). */
export default function AdminUserDeletion({ userId, displayName, email, deletion, enabled, isSelf }: Props) {
  const { t, locale } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [undone, setUndone] = useState(false);

  const undo = async () => {
    if (offlineReadOnly) return;
    setPending(true);
    setError(null);
    try {
      const result = await cancelAccountDeletionAction(userId);
      if (result.ok) {
        setUndone(true);
        router.refresh();
      } else {
        setError(t(accountDeletionErrorKey(result.code)));
      }
    } catch {
      setError(t(accountDeletionErrorKey('failed')));
    } finally {
      setPending(false);
    }
  };

  if (!deletion && !enabled && !undone) return null;

  return (
    <section
      aria-labelledby="admin-deletion-heading"
      data-testid="admin-user-deletion"
      className="rounded-panel border border-line bg-surface p-5 md:p-6 space-y-3"
    >
      <h2 id="admin-deletion-heading" className="text-caption font-semibold text-fg-muted">
        {t('deletion.admin.heading')}
      </h2>

      {deletion ? (
        <>
          <p className="text-body text-fg">
            {deletion.started
              ? t('deletion.admin.started')
              : t('deletion.admin.planned', {
                  date: new Date(deletion.delete_after).toLocaleDateString(LOCALE_DATE_TAGS[locale], {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  }),
                })}
          </p>
          {!deletion.started && (
            <Button type="button" variant="outline" onClick={undo} disabled={pending || offlineReadOnly} title={offlineHint} data-testid="admin-undo-deletion">
              {t('deletion.admin.undo')}
            </Button>
          )}
        </>
      ) : isSelf ? (
        <p className="text-meta text-fg-muted">{t('deletion.admin.selfNote')}</p>
      ) : enabled ? (
        <DeleteAccountDialog
          userId={userId}
          email={email}
          label={t('deletion.confirm')}
          title={t('deletion.admin.title', { name: displayName })}
          intro={t('deletion.admin.intro', { name: displayName })}
          details={[t('deletion.admin.keeps'), t('deletion.admin.removes')]}
          onRequested={() => {
            setUndone(false);
            router.refresh();
          }}
          testId="admin-delete-account"
        />
      ) : null}

      {error && (
        <p role="alert" className="text-meta text-danger">
          {error}
        </p>
      )}
      <p role="status" aria-live="polite" className={undone ? 'text-meta text-fg-muted' : 'sr-only'}>
        {undone ? t('deletion.admin.undone') : null}
      </p>
    </section>
  );
}
