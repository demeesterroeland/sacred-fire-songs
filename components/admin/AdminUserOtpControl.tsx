'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, KeyRound } from 'lucide-react';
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
import { regenerateUserOtp } from '@/lib/actions/adminUsers';
import type { RegenerateOtpResult } from '@/lib/admin/inviteTypes';
import type { UserStatus } from '@/lib/admin/types';

interface Props {
  userId: string;
  displayName: string;
  email: string;
  status: UserStatus;
  /** The admin looking at their own details: regenerating here is not offered. */
  isSelf: boolean;
}

/**
 * One-time password regeneration panel on the admin user detail page (Story 3.6.11, #766).
 * Asks for confirmation before replacing the user's current password, displays the generated
 * one-time password once inside the dialog, and clears it as soon as the dialog closes.
 */
export default function AdminUserOtpControl({ userId, displayName, email, status, isSelf }: Props) {
  const { t } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Extract<RegenerateOtpResult, { ok: true }> | null>(null);
  const [copied, setCopied] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  const suspended = status === 'suspended';
  const blocked = isSelf || suspended;

  const setDialogOpen = (next: boolean) => {
    if (pending) return;
    setOpen(next);
    if (!next) {
      setError(null);
      setDone(null);
      setCopied(false);
    }
  };

  const confirm = async () => {
    if (offlineReadOnly || pending) return;
    setPending(true);
    setError(null);
    try {
      const result = await regenerateUserOtp(userId);
      if (result.ok) {
        setDone(result);
        router.refresh();
      } else {
        setError(t(`admin.otp.error.${result.error}`));
      }
    } catch {
      setError(t('admin.otp.error.failed'));
    } finally {
      setPending(false);
    }
  };

  const copyPassword = async () => {
    if (!done?.oneTimePassword) return;
    try {
      await navigator.clipboard.writeText(done.oneTimePassword);
      setCopied(true);
    } catch {
      /* the password stays visible and selectable */
    }
  };

  return (
    <section
      aria-labelledby="admin-otp-heading"
      data-testid="admin-user-otp"
      className="rounded-panel border border-line bg-surface p-5 md:p-6 space-y-3"
    >
      <h2 id="admin-otp-heading" className="text-caption font-semibold text-fg-muted">
        {t('admin.otp.heading')}
      </h2>

      {isSelf ? (
        <p className="text-meta text-fg-muted" data-testid="admin-otp-self">
          {t('admin.otp.selfNote')}
        </p>
      ) : suspended ? (
        <p className="text-meta text-fg-muted" data-testid="admin-otp-suspended">
          {t('admin.otp.suspendedNote')}
        </p>
      ) : (
        <>
          <p className="text-body text-fg-muted">{t('admin.otp.note')}</p>
          <Button
            ref={opener}
            type="button"
            variant="outline"
            onClick={() => setDialogOpen(true)}
            disabled={offlineReadOnly}
            title={offlineHint}
            data-testid="admin-otp-trigger"
          >
            <KeyRound aria-hidden="true" />
            {t('admin.otp.action')}
          </Button>
        </>
      )}

      {!blocked && (
        <Dialog open={open} onOpenChange={setDialogOpen}>
          <DialogContent
            className="max-w-md rounded-panel border border-line bg-surface p-6 text-fg shadow-sheet"
            data-testid="admin-otp-dialog"
            onCloseAutoFocus={(event) => {
              if (opener.current?.isConnected) {
                event.preventDefault();
                opener.current.focus();
              }
            }}
          >
            <DialogHeader>
              <DialogTitle className="text-row font-semibold text-fg">{t('admin.otp.confirmTitle')}</DialogTitle>
              <DialogDescription className="text-body text-fg-muted">
                {done ? t('admin.otp.done', { email: done.email }) : t('admin.otp.confirmBody', { name: displayName, email })}
              </DialogDescription>
            </DialogHeader>

            {done ? (
              <div className="space-y-4" role="status">
                <div className="space-y-2">
                  <p className="text-caption font-semibold text-fg-muted">{t('admin.create.password')}</p>
                  <div className="flex items-center gap-2">
                    <code
                      data-testid="admin-regenerated-otp"
                      className="flex-1 min-w-0 break-all rounded-control border border-line bg-surface px-3 py-2 text-body text-fg select-all"
                    >
                      {done.oneTimePassword}
                    </code>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={copyPassword}
                      aria-label={t('admin.create.copy')}
                      title={t(copied ? 'admin.create.copied' : 'admin.create.copy')}
                    >
                      {copied ? <Check /> : <Copy />}
                    </Button>
                  </div>
                  <p className="text-caption text-fg-muted">{t('admin.create.passwordHint', { email: done.email })}</p>
                </div>
                <DialogFooter>
                  <Button type="button" onClick={() => setDialogOpen(false)}>
                    {t('admin.invite.close')}
                  </Button>
                </DialogFooter>
              </div>
            ) : (
              <>
                {error && (
                  <p role="alert" className="text-meta text-danger" data-testid="admin-otp-error">
                    {error}
                  </p>
                )}
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={pending}>
                    {t('admin.invite.cancel')}
                  </Button>
                  <Button type="button" onClick={confirm} disabled={pending || offlineReadOnly} title={offlineHint} data-testid="admin-otp-confirm">
                    {pending ? t('admin.invite.working') : t('admin.otp.confirmAction')}
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      )}
    </section>
  );
}
