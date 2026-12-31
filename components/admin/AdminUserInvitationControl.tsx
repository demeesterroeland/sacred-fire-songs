'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocale } from '@/context/LocaleContext';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import { resendInvitation } from '@/lib/actions/adminUsers';
import type { ResendInvitationError } from '@/lib/admin/inviteTypes';

interface Props {
  userId: string;
  email: string;
  /**
   * `resendable`: the person was invited and has not confirmed the link. `confirmed`: the link was used (or the
   * account was created with a one-time password) but the person never signed in: no resend, a one-time password instead.
   * Decided on the server from the auth user (`fetchInvitationPanelState`). `null`: nothing to offer; the panel
   * stays only while a message of the last attempt is on screen (the refresh after a refusal can end the invitation).
   */
  state: 'resendable' | 'confirmed' | null;
}

type Outcome = { kind: 'sent'; text: string } | { kind: 'error'; text: string } | null;

/**
 * Invitation panel on the admin user detail page (Story 3.6.9, #714): resend the invitation e-mail of an
 * account that has not accepted yet. The server re-checks everything; this only shows the result.
 */
export default function AdminUserInvitationControl({ userId, email, state }: Props) {
  const { t } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>(null);

  const send = async () => {
    if (offlineReadOnly || pending) return;
    setPending(true);
    setOutcome(null);
    try {
      const result = await resendInvitation(userId);
      if (result.ok) {
        setOutcome({ kind: 'sent', text: t(result.auditLogged ? 'admin.invitation.sent' : 'admin.invitation.sentNoAudit', { email: result.email }) });
        router.refresh();
      } else {
        const error: ResendInvitationError = result.error;
        setOutcome({ kind: 'error', text: t(`admin.invitation.error.${error}`) });
        // The account is no longer waiting: the panel on screen is stale.
        if (error === 'notInvited') router.refresh();
      }
    } catch {
      setOutcome({ kind: 'error', text: t('admin.invitation.error.failed') });
    } finally {
      setPending(false);
    }
  };

  // Nothing to offer and nothing to say: no panel.
  if (!state && !outcome) return null;

  return (
    <section
      aria-labelledby="admin-invitation-heading"
      data-testid="admin-user-invitation"
      className="rounded-panel border border-line bg-surface p-5 md:p-6 space-y-3"
    >
      <h2 id="admin-invitation-heading" className="text-caption font-semibold text-fg-muted">
        {t('admin.invitation.heading')}
      </h2>

      {state === 'confirmed' && (
        <p className="text-meta text-fg-muted" data-testid="admin-invitation-confirmed">
          {t('admin.invitation.confirmedNote')}
        </p>
      )}
      {state === 'resendable' && (
        <>
          <p className="text-body text-fg-muted">{t('admin.invitation.note')}</p>
          <Button type="button" variant="outline" onClick={send} disabled={pending || offlineReadOnly} title={offlineHint} data-testid="admin-invitation-resend">
            <Mail aria-hidden="true" />
            {pending ? t('admin.invitation.working') : t('admin.invitation.action')}
          </Button>
        </>
      )}

      {/* One place for the message, whatever the state: the refresh after a refusal can change the state, and the
          message (announced by its role) must not vanish or be rebuilt with it. */}
      {outcome?.kind === 'sent' && (
        <p role="status" className="text-meta text-fg" data-testid="admin-invitation-sent">
          {outcome.text}
        </p>
      )}
      {outcome?.kind === 'error' && (
        <p role="alert" className="text-meta text-danger" data-testid="admin-invitation-error">
          {outcome.text}
        </p>
      )}
    </section>
  );
}
