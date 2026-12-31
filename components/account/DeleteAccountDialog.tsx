'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useLocale } from '@/context/LocaleContext';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import { requestAccountDeletionAction } from '@/app/actions/accountDeletion';
import { accountDeletionErrorKey } from '@/lib/admin/accountDeletion';

interface Props {
  userId: string;
  email: string;
  /** Text of the button that opens the dialog. */
  label: string;
  title: string;
  intro: string;
  /** What stays and what is deleted, one paragraph each. */
  details: string[];
  onRequested: () => void;
  testId: string;
}

const normalize = (email: string) => email.trim().toLowerCase();

/**
 * The button and the confirmation to delete an account (Story 3.6.14, #912), for an admin and for the member.
 * Nothing is sent until the e-mail address of the account is typed; the database checks the address again.
 */
export default function DeleteAccountDialog({ userId, email, label, title, intro, details, onRequested, testId }: Props) {
  const { t } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  const matches = normalize(typed) === normalize(email);

  const openDialog = () => {
    setTyped('');
    setError(null);
    setOpen(true);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (offlineReadOnly || pending || !matches) return;
    setPending(true);
    setError(null);
    try {
      const result = await requestAccountDeletionAction(userId, typed);
      if (result.ok) {
        setOpen(false);
        onRequested();
      } else {
        setError(t(accountDeletionErrorKey(result.code)));
      }
    } catch {
      setError(t(accountDeletionErrorKey('failed')));
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button
        ref={opener}
        type="button"
        variant="outline"
        onClick={openDialog}
        disabled={offlineReadOnly}
        title={offlineHint}
        className="text-danger hover:text-danger"
        data-testid={testId}
      >
        {label}
      </Button>

      <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <DialogContent
          className="max-w-md rounded-panel border border-line bg-surface p-6 text-fg shadow-sheet"
          data-testid="delete-account-dialog"
          onCloseAutoFocus={(event) => {
            if (opener.current?.isConnected) {
              event.preventDefault();
              opener.current.focus();
            }
          }}
        >
          <form onSubmit={submit} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="text-row font-semibold text-fg">{title}</DialogTitle>
              <DialogDescription className="text-body text-fg-muted">{intro}</DialogDescription>
            </DialogHeader>

            {details.map((text) => (
              <p key={text} className="text-body text-fg-muted">{text}</p>
            ))}

            <div className="space-y-1.5">
              <label htmlFor="delete-account-email" className="text-meta font-semibold text-fg break-words">
                {t('deletion.confirmLabel', { email })}
              </label>
              <Input
                id="delete-account-email"
                type="text"
                inputMode="email"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                className="min-h-tap rounded-control border-line-strong bg-surface text-fg"
              />
            </div>

            {error && (
              <p role="alert" className="text-meta text-danger">
                {error}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={pending}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" variant="destructive" disabled={pending || !matches || offlineReadOnly} title={offlineHint} data-testid="delete-account-confirm">
                {t('deletion.confirm')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
