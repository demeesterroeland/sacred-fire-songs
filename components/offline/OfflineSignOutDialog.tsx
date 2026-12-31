'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useLocale } from '@/context/LocaleContext';
import type { OfflineSignOutResult } from '@/lib/offline/offlineSignOut';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Signs out on this device and wipes the saved library; says what really happened. */
  signOut: () => Promise<OfflineSignOutResult>;
  /** The session is gone from the device. */
  onSignedOut: () => void;
}

/**
 * Signing out while offline (Story 4.3.7, #363): a person who signs out here can only sign in again with a
 * connection, and the saved songs leave the device. So it asks first. Cancel changes nothing.
 */
export default function OfflineSignOutDialog({ open, onOpenChange, signOut, onSignedOut }: Props) {
  const { t } = useLocale();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const change = (next: boolean) => {
    if (pending) return;
    if (!next) setFailed(false);
    onOpenChange(next);
  };

  const confirm = async () => {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      const result = await signOut();
      if (!result.signedOut) {
        setFailed(true);
        return;
      }
      // Signed out, but the copy is still on the device: never say it is gone.
      if (!result.libraryWiped) toast.error(t('offlineMode.signOut.wipeFailed'));
      onOpenChange(false);
      onSignedOut();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent
        role="alertdialog"
        showCloseButton={false}
        className="rounded-panel border border-line bg-surface p-6 text-fg shadow-sheet sm:max-w-md"
        data-testid="offline-sign-out-dialog"
      >
        <DialogHeader>
          <DialogTitle className="text-row font-semibold text-fg">{t('offlineMode.signOut.title')}</DialogTitle>
          <DialogDescription className="text-body text-fg-muted">{t('offlineMode.signOut.body')}</DialogDescription>
        </DialogHeader>
        {failed && (
          <p role="alert" className="text-meta text-danger">
            {t('offlineMode.signOut.failed')}
          </p>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => change(false)} disabled={pending}>
            {t('common.cancel')}
          </Button>
          <Button type="button" variant="destructive" className="min-w-0 whitespace-normal" onClick={confirm} disabled={pending}>
            {pending ? t('offlineMode.signOut.working') : t('offlineMode.signOut.confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
