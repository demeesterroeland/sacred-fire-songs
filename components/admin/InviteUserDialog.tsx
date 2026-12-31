'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLocale } from '@/context/LocaleContext';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import { createUser, inviteUser } from '@/lib/actions/adminUsers';
import { ASSIGNABLE_ROLES } from '@/lib/admin/types';
import type { InvitableRole, InviteMode, InviteResult } from '@/lib/admin/inviteTypes';

/**
 * Admin → Users: "Invite user" (e-mail with a link) and "Create user" (one-time password shown once)
 * (Story 3.6.2, #275). The server actions re-check the admin role; this dialog is only the form.
 */
export default function InviteUserDialog({ mode, open, onOpenChange }: { mode: InviteMode; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const router = useRouter();
  const emailId = useId();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<InvitableRole>('member');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Extract<InviteResult, { ok: true }> | null>(null);
  const [copied, setCopied] = useState(false);

  const roleLabel = (r: InvitableRole) => t(`admin.role.${r}`);
  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) {
      setEmail('');
      setRole('member');
      setError(null);
      setDone(null);
      setCopied(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (offlineReadOnly || pending) return;
    setPending(true);
    setError(null);
    try {
      const result = await (mode === 'invite' ? inviteUser : createUser)({ email, role });
      if (result.ok) {
        setDone(result);
        router.refresh();
      } else {
        setError(t(`admin.invite.error.${result.error}`));
      }
    } catch {
      setError(t('admin.invite.error.failed'));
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
    <Dialog open={open} onOpenChange={close}>
      <DialogContent data-testid={`admin-${mode}-dialog`}>
        <DialogHeader>
          <DialogTitle className="text-row font-semibold text-fg">{t(mode === 'invite' ? 'admin.invite.title' : 'admin.create.title')}</DialogTitle>
          <DialogDescription className="text-body text-fg-muted">
            {t(mode === 'invite' ? 'admin.invite.description' : 'admin.create.description')}
          </DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="space-y-4" role="status">
            <p className="text-body text-fg">
              {t(mode === 'invite' ? 'admin.invite.sent' : 'admin.create.done', { email: done.email, role: roleLabel(done.role) })}
            </p>
            {done.oneTimePassword && (
              <div className="space-y-2">
                <p className="text-caption font-semibold text-fg-muted">{t('admin.create.password')}</p>
                <div className="flex items-center gap-2">
                  <code
                    data-testid="admin-one-time-password"
                    className="flex-1 min-w-0 break-all rounded-control border border-line bg-surface px-3 py-2 text-body text-fg select-all"
                  >
                    {done.oneTimePassword}
                  </code>
                  <Button type="button" variant="outline" size="icon" onClick={copyPassword} aria-label={t('admin.create.copy')} title={t(copied ? 'admin.create.copied' : 'admin.create.copy')}>
                    {copied ? <Check /> : <Copy />}
                  </Button>
                </div>
                <p className="text-caption text-fg-muted">{t('admin.create.passwordHint', { email: done.email })}</p>
              </div>
            )}
            <DialogFooter>
              <Button type="button" onClick={() => close(false)}>
                {t('admin.invite.close')}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label htmlFor={emailId} className="text-caption font-semibold text-fg-muted">
                {t('admin.invite.email')}
              </label>
              <Input
                id={emailId}
                type="email"
                autoComplete="off"
                inputMode="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${emailId}-error` : undefined}
                placeholder={t('field.email.placeholder')}
                className="w-full min-h-tap h-auto rounded-control border-line-strong bg-surface px-3 py-2 text-body text-fg shadow-none placeholder:text-fg-subtle"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-caption font-semibold text-fg-muted">{t('admin.invite.role')}</p>
              <Segmented
                aria-label={t('admin.invite.role')}
                options={ASSIGNABLE_ROLES.map((r) => ({ value: r, label: roleLabel(r) }))}
                value={role}
                onChange={(v) => setRole(v as InvitableRole)}
              />
            </div>
            {error && (
              <p id={`${emailId}-error`} role="alert" className="text-body text-danger">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => close(false)}>
                {t('admin.invite.cancel')}
              </Button>
              <Button type="submit" disabled={pending || offlineReadOnly} title={offlineHint}>
                {pending ? t('admin.invite.working') : t(mode === 'invite' ? 'admin.invite.submit' : 'admin.create.submit')}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
