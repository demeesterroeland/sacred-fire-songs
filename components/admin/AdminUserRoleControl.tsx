'use client';

import { useId, useState, useTransition } from 'react';
import { ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { changeUserRoleAction } from '@/app/actions/adminUserRole';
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
import { ASSIGNABLE_ROLES, type UserRole } from '@/lib/admin/types';

interface AdminUserRoleControlProps {
  userId: string;
  userName: string;
  role: UserRole;
  /** True when the signed-in admin views their own details: the role cannot be changed. */
  isSelf: boolean;
}

/**
 * Story 3.6.4 (#277): role selector + confirmation dialog on the admin user detail page.
 * The rules (own role, last active admin, audit entry) are enforced in the database; this
 * component only mirrors the own-role rule by disabling the selector.
 */
export default function AdminUserRoleControl({ userId, userName, role, isSelf }: AdminUserRoleControlProps) {
  const { t } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const selectId = useId();
  const [selected, setSelected] = useState<UserRole>(role);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  // A legacy `musician` account keeps its role in the list so the selector shows the truth.
  const options: UserRole[] = ASSIGNABLE_ROLES.includes(role as (typeof ASSIGNABLE_ROLES)[number])
    ? [...ASSIGNABLE_ROLES]
    : [role, ...ASSIGNABLE_ROLES];
  const changed = selected !== role;

  const cancel = () => {
    setConfirming(false);
    setSelected(role);
  };

  const confirm = () => {
    setConfirming(false);
    if (offlineReadOnly) return;
    startTransition(async () => {
      try {
        const outcome = await changeUserRoleAction(userId, selected);
        if (outcome.ok) {
          toast.success(
            outcome.changed
              ? t('admin.role.change.success', { role: t(`admin.role.${selected}`) })
              : t('admin.role.change.unchanged', { name: userName })
          );
        } else {
          toast.error(t(`admin.role.change.error.${outcome.reason ?? 'error'}`));
          setSelected(role);
        }
      } catch {
        toast.error(t('admin.role.change.error.error'));
        setSelected(role);
      }
    });
  };

  return (
    <div className="space-y-2">
      <label htmlFor={selectId} className="block text-caption font-semibold text-fg-muted">
        {t('admin.role.change.label')}
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <select
            id={selectId}
            value={selected}
            disabled={isSelf || pending}
            aria-label={t('admin.role.change.selectLabel', { name: userName })}
            onChange={(e) => setSelected(e.target.value as UserRole)}
            className="min-h-tap min-w-44 cursor-pointer appearance-none rounded-control border border-line-strong bg-surface px-4 py-2.5 pr-10 text-body font-medium text-fg disabled:cursor-not-allowed disabled:opacity-60"
          >
            {options.map((r) => (
              <option key={r} value={r}>
                {t(`admin.role.${r}`)}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted" />
        </div>
        {!isSelf && (
          <Button
            type="button"
            disabled={!changed || pending || offlineReadOnly}
            title={offlineHint}
            onClick={() => setConfirming(true)}
          >
            {t('admin.role.change.apply')}
          </Button>
        )}
      </div>
      {isSelf && <p className="text-meta text-fg-muted">{t('admin.role.change.selfNote')}</p>}

      <Dialog open={confirming} onOpenChange={(open) => !open && cancel()}>
        <DialogContent className="rounded-panel border-line bg-surface text-fg sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-row font-semibold text-fg">
              {t('admin.role.change.confirmTitle', { role: t(`admin.role.${selected}`) })}
            </DialogTitle>
            <DialogDescription className="text-body text-fg-muted">
              {t('admin.role.change.confirmBody', {
                name: userName,
                from: t(`admin.role.${role}`),
                to: t(`admin.role.${selected}`),
              })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={cancel}>
              {t('common.cancel')}
            </Button>
            <Button type="button" onClick={confirm} disabled={offlineReadOnly} title={offlineHint}>
              {t('admin.role.change.confirmAction')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
