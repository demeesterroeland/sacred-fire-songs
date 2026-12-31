'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Ban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useLocale } from '@/context/LocaleContext';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import { LOCALE_DATE_TAGS } from '@/lib/i18n';
import { suspendUserAction, reactivateUserAction } from '@/app/actions/userSuspension';
import { SUSPENSION_REASON_MAX, suspensionErrorKey } from '@/lib/admin/userSuspension';
import type { UserStatus } from '@/lib/admin/types';

interface Props {
  userId: string;
  displayName: string;
  status: UserStatus;
  suspendedAt: string | null;
  suspensionReason: string | null;
  /** The admin looking at their own details: suspending is not offered. */
  isSelf: boolean;
}

/**
 * Suspend / reactivate panel on the admin user detail page (Story 3.6.3, #276).
 * Both actions ask for a confirmation; suspending also asks for a reason that goes to the audit log.
 * Nothing is sent until the dialog is confirmed. The server and the database enforce the rules again.
 */
export default function AdminUserSuspension({
  userId,
  displayName,
  status,
  suspendedAt,
  suspensionReason,
  isSelf,
}: Props) {
  const { t, locale } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const opener = useRef<HTMLButtonElement>(null);

  const suspended = status === 'suspended';

  const openDialog = () => {
    setReason('');
    setError(null);
    setDone(null);
    setOpen(true);
  };

  const confirm = () => {
    if (offlineReadOnly || pending) return;
    setError(null);
    startTransition(async () => {
      const result = suspended
        ? await reactivateUserAction(userId)
        : await suspendUserAction(userId, reason);
      if (result.ok) {
        setOpen(false);
        if (!suspended) setDone(t('admin.suspend.suspended'));
        else setDone(t(result.recordingsNotLinked ? 'admin.suspend.reactivatedNotLinked' : 'admin.suspend.reactivated'));
        router.refresh();
      } else {
        setError(t(suspensionErrorKey(result.code)));
      }
    });
  };

  const date = suspendedAt
    ? new Date(suspendedAt).toLocaleDateString(LOCALE_DATE_TAGS[locale], {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '';

  const reasonMissing = !suspended && reason.trim().length === 0;

  return (
    <section
      aria-labelledby="admin-suspend-heading"
      data-testid="admin-user-suspension"
      className="rounded-panel border border-line bg-surface p-5 md:p-6 space-y-3"
    >
      <h2 id="admin-suspend-heading" className="text-caption font-semibold text-fg-muted">
        {t('admin.suspend.heading')}
      </h2>

      <div className="space-y-1 text-body text-fg">
        {suspended ? (
          <>
            <p>{t('admin.suspend.suspendedNote', { date })}</p>
            {suspensionReason ? (
              <p className="text-meta text-fg-muted" data-testid="admin-suspend-reason">
                {t('admin.suspend.reasonShown', { reason: suspensionReason })}
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-fg-muted">{t('admin.suspend.activeNote')}</p>
        )}
      </div>

      {isSelf ? (
        <p className="text-meta text-fg-muted" data-testid="admin-suspend-self">
          {t('admin.suspend.selfNote')}
        </p>
      ) : (
        <Button
          ref={opener}
          type="button"
          variant="outline"
          onClick={openDialog}
          disabled={offlineReadOnly}
          title={offlineHint}
          data-testid={suspended ? 'admin-reactivate' : 'admin-suspend'}
        >
          {!suspended && <Ban aria-hidden="true" />}
          {t(suspended ? 'admin.suspend.reactivateAction' : 'admin.suspend.action')}
        </Button>
      )}

      <p role="status" aria-live="polite" className={done ? 'text-meta text-fg-muted' : 'sr-only'}>
        {done}
      </p>

      <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <DialogContent
          className="max-w-md rounded-panel border border-line bg-surface p-6 text-fg shadow-sheet"
          data-testid="admin-suspend-dialog"
          onCloseAutoFocus={(event) => {
            if (opener.current?.isConnected) {
              event.preventDefault();
              opener.current.focus();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-row font-semibold text-fg">
              {t(suspended ? 'admin.suspend.reactivateTitle' : 'admin.suspend.confirmTitle', { name: displayName })}
            </DialogTitle>
            <DialogDescription className="text-body text-fg-muted">
              {t(suspended ? 'admin.suspend.reactivateBody' : 'admin.suspend.confirmBody', { name: displayName })}
            </DialogDescription>
          </DialogHeader>

          {!suspended && (
            <div className="space-y-1.5">
              <label htmlFor="admin-suspend-reason" className="text-meta font-semibold text-fg">
                {t('admin.suspend.reasonLabel')}
              </label>
              <textarea
                id="admin-suspend-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={SUSPENSION_REASON_MAX}
                rows={3}
                className="w-full rounded-control border border-line-strong bg-surface p-3 text-body text-fg"
              />
            </div>
          )}

          {error && (
            <p role="alert" className="text-meta text-danger" data-testid="admin-suspend-error">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>
              {t('common.cancel')}
            </Button>
            <Button
              type="button"
              variant={suspended ? 'default' : 'destructive'}
              onClick={confirm}
              disabled={pending || reasonMissing || offlineReadOnly}
              title={offlineHint}
              data-testid="admin-suspend-confirm"
            >
              {t(suspended ? 'admin.suspend.reactivateConfirm' : 'admin.suspend.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
