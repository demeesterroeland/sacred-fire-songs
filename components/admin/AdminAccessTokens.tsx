'use client';

import { useState } from 'react';
import { AppLink as Link } from '@/components/ui/app-link';
import { useRouter } from 'next/navigation';

import { setMcpSwitchAction } from '@/app/actions/adminAccessTokens';
import AccessTokenList from '@/components/account/settings/AccessTokenList';
import { Switch } from '@/components/ui/switch';
import { useLocale } from '@/context/LocaleContext';
import { useOfflineReadOnly } from '@/hooks/useOfflineReadOnly';
import type { AdminAccessTokensPage } from '@/lib/admin/accessTokens';

const href = (page: number) => (page > 1 ? `/admin/access-tokens?page=${page}` : '/admin/access-tokens');

const pageLinkClass =
  'inline-flex min-h-tap items-center justify-center rounded-control border border-line-strong px-4 text-meta font-medium text-fg transition-colors hover:bg-surface-2';

function McpSwitch({ switchedOn }: { switchedOn: boolean }) {
  const { t } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const router = useRouter();
  const [on, setOn] = useState(switchedOn);
  // A refresh may bring another position (another admin turned the switch); the server's one wins.
  const [seen, setSeen] = useState(switchedOn);
  if (seen !== switchedOn) {
    setSeen(switchedOn);
    setOn(switchedOn);
  }
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const change = async (next: boolean) => {
    if (offlineReadOnly) return;
    setPending(true);
    setFailed(false);
    const result = await setMcpSwitchAction(next).catch(() => ({ ok: false }));
    setPending(false);
    if (result.ok) {
      setOn(next);
      router.refresh();
    } else {
      setFailed(true);
    }
  };

  return (
    <div className="rounded-panel border border-line bg-surface p-4 space-y-1">
      <label className="flex min-h-tap cursor-pointer items-center justify-between gap-4">
        <span id="mcp-switch-label" className="text-row font-semibold text-fg">{t('admin.tokens.switch.label')}</span>
        <Switch
          checked={on}
          disabled={pending || offlineReadOnly}
          title={offlineHint}
          onCheckedChange={change}
          aria-labelledby="mcp-switch-label"
          aria-describedby="mcp-switch-state"
        />
      </label>
      <p id="mcp-switch-state" aria-live="polite" className="text-meta text-fg-muted">
        {t(on ? 'admin.tokens.switch.on' : 'admin.tokens.switch.off')}
      </p>
      {failed && <p role="alert" className="text-meta text-danger">{t('admin.tokens.switch.error')}</p>}
    </div>
  );
}

/** Story 8.1.9 (#915): the global MCP switch above every member's tokens, newest first. */
export default function AdminAccessTokens({
  result,
  switchedOn,
  page,
}: {
  /** Null when the list could not be read. */
  result: AdminAccessTokensPage | null;
  /** Null when the switch could not be read. */
  switchedOn: boolean | null;
  page: number;
}) {
  const { t } = useLocale();

  return (
    <div className="space-y-6">
      <p className="max-w-prose text-body text-fg-muted">{t('admin.tokens.intro')}</p>
      {switchedOn === null ? (
        <p role="alert" className="text-meta text-danger">{t('admin.tokens.switch.unknown')}</p>
      ) : (
        <McpSwitch switchedOn={switchedOn} />
      )}
      <AccessTokenList admin tokens={result?.rows ?? null} />
      {(page > 1 || result?.hasNext) && (
        <nav aria-label={t('admin.singerInvitations.pages')} className="flex justify-between gap-3">
          {page > 1 ? <Link href={href(page - 1)} className={pageLinkClass}>{t('admin.singerInvitations.newer')}</Link> : <span />}
          {result?.hasNext && <Link href={href(page + 1)} className={pageLinkClass}>{t('admin.singerInvitations.older')}</Link>}
        </nav>
      )}
    </div>
  );
}
