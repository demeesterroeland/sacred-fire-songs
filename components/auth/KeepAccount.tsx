'use client';

import { useState } from 'react';
import { AppLink as Link } from '@/components/ui/app-link';
import { UserCheck } from 'lucide-react';
import { keepAccountAction } from '@/app/actions/accountDeletion';
import { AuthCard, AuthHeader, AuthNotice, AuthPage } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/context/LocaleContext';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import { accountDeletionErrorKey, type CancelDeletionResult } from '@/lib/admin/accountDeletion';

type Param = string | string[] | undefined;

/**
 * Undo the deletion of your own account (Story 3.6.14, #912). Only the button does it, never opening the page: mail
 * programs open the links in an e-mail to check them.
 */
export default function KeepAccount({ account, token }: { account: Param; token: Param }) {
  const { t } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CancelDeletionResult | null>(null);

  const keep = async () => {
    if (offlineReadOnly) return;
    setBusy(true);
    setResult(null);
    setResult(await keepAccountAction(account, token).catch(() => ({ ok: false, code: 'failed' }) as const));
    setBusy(false);
  };

  const done = result?.ok === true;
  const code = result && !result.ok ? result.code : null;
  const linkRefused = code === 'not_requested';

  return (
    <AuthPage>
      <AuthCard>
        <AuthHeader
          icon={<UserCheck />}
          title={t(done ? 'auth.keepAccount.doneTitle' : 'auth.keepAccount.title')}
          description={done ? undefined : t('auth.keepAccount.description')}
        />
        {done && (
          <div className="mb-6">
            <AuthNotice tone="info">{t('auth.keepAccount.done')}</AuthNotice>
          </div>
        )}
        {code && (
          <div className="mb-6">
            <AuthNotice tone="error">{t(linkRefused ? 'auth.keepAccount.linkRefused' : accountDeletionErrorKey(code))}</AuthNotice>
          </div>
        )}
        {done || linkRefused ? (
          <Button asChild className="w-full">
            <Link href="/auth/login">{t('auth.signInLink')}</Link>
          </Button>
        ) : code === 'started' ? null : (
          <Button type="button" className="w-full" disabled={busy || offlineReadOnly} title={offlineHint} onClick={keep}>
            {t('email.accountDeletion.keep')}
          </Button>
        )}
      </AuthCard>
    </AuthPage>
  );
}
