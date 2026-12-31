"use client";

import { useRef, useState } from "react";
import { AppLink as Link } from "@/components/ui/app-link";
import { useRouter } from "next/navigation";
import { revokeAccessTokenAction } from "@/app/actions/accessTokens";
import { adminRevokeAccessTokenAction } from "@/app/actions/adminAccessTokens";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLocale } from "@/context/LocaleContext";
import { useOfflineReadOnly } from "@/hooks/useOfflineReadOnly";
import { LOCALE_DATE_TAGS } from "@/lib/i18n";
import { tokenStatus } from "@/lib/tokens/status";
import type { AccessToken } from "@/lib/tokens/types";

type ListedToken = AccessToken & {
  /** Set in the admin view, where the tokens belong to different members. */
  owner?: { id: string; name: string };
};

/**
 * Tokens as metadata only: a token can never be shown again. The member's own (Story 8.1.2, #708),
 * or with `admin` every member's (Story 8.1.9, #915).
 */
export default function AccessTokenList({ tokens, admin = false }: { tokens: ListedToken[] | null; admin?: boolean }) {
  const { t, locale } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  // A fixed time zone, so the server render and the browser agree on the day.
  const format = new Intl.DateTimeFormat(LOCALE_DATE_TAGS[locale], { dateStyle: "medium", timeZone: "UTC" });
  const date = (iso: string) => format.format(new Date(iso));
  const router = useRouter();
  const [revoking, setRevoking] = useState<ListedToken | null>(null);
  const list = admin ? "admin.tokens.list" : "settings.tokens.list";
  const Heading = admin ? "h2" : "h3";
  const revoke = admin ? adminRevokeAccessTokenAction : revokeAccessTokenAction;
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  // Set when a revoke succeeds: the row's button is gone, so focus goes to the heading instead.
  const revoked = useRef(false);
  // The Revoke button that opened the dialog; the dialog has no Radix trigger to return focus to.
  const opener = useRef<HTMLButtonElement | null>(null);

  const close = () => {
    if (pending) return;
    setRevoking(null);
    setFailed(false);
  };

  const confirm = async () => {
    if (offlineReadOnly || !revoking || pending) return;
    setPending(true);
    setFailed(false);
    const result = await revoke(revoking.id).catch(() => ({ ok: false }));
    setPending(false);
    if (result.ok) {
      revoked.current = true;
      setRevoking(null);
      router.refresh();
    } else {
      setFailed(true);
    }
  };

  return (
    <div className="space-y-3">
      <Heading ref={heading} tabIndex={-1} className="text-row font-semibold text-fg">{t(`${list}.heading`)}</Heading>
      {tokens === null ? (
        <p role="alert" className="text-meta text-danger">{t(`${list}.error`)}</p>
      ) : tokens.length === 0 ? (
        <p className="text-meta text-fg-muted">{t(`${list}.empty`)}</p>
      ) : (
        <ul className="space-y-2">
          {tokens.map((token) => {
            const status = tokenStatus(token);
            return (
              <li key={token.id} className="rounded-panel border border-line bg-surface p-4 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-fg break-all">{token.name}</p>
                  <span className="rounded-pill bg-chip px-2.5 py-0.5 text-caption font-semibold text-on-chip">
                    {t(`settings.tokens.status.${status}`)}
                  </span>
                </div>
                {token.owner && (
                  <p className="text-meta text-fg-muted break-words">
                    <Link href={`/admin/users/${token.owner.id}`} className="underline underline-offset-2 hover:text-fg">
                      {t("admin.tokens.list.owner", { name: token.owner.name })}
                    </Link>
                  </p>
                )}
                <p className="text-caption text-fg-muted break-all">
                  <code>{token.prefix}…</code> · <code>{token.scopes.join(" ")}</code>
                </p>
                <p className="text-caption text-fg-muted">
                  {t("settings.tokens.list.created", { date: date(token.createdAt) })}
                  {" · "}
                  {t("settings.tokens.list.expires", { date: date(token.expiresAt) })}
                  {" · "}
                  {token.lastUsedAt
                    ? t("settings.tokens.list.lastUsed", { date: date(token.lastUsedAt) })
                    : t("settings.tokens.list.neverUsed")}
                </p>
                {status === "active" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={offlineReadOnly}
                    title={offlineHint}
                    onClick={(event) => {
                      opener.current = event.currentTarget;
                      setRevoking(token);
                    }}
                    aria-label={
                      token.owner
                        ? t("admin.tokens.revoke.named", { name: token.name, owner: token.owner.name })
                        : t("settings.tokens.revoke.named", { name: token.name })
                    }
                    className="text-danger hover:text-danger"
                  >
                    {t("settings.tokens.revoke.action")}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={revoking !== null} onOpenChange={(open) => !open && close()}>
        <DialogContent
          className="max-w-md rounded-panel border border-line bg-surface p-6 text-fg shadow-sheet"
          // Cancel: focus goes back to the Revoke button that opened the dialog.
          // After a revoke that button is gone, so focus goes to the list's heading.
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const target = revoked.current || !opener.current?.isConnected ? heading.current : opener.current;
            revoked.current = false;
            opener.current = null;
            target?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-row font-semibold text-fg">{t("settings.tokens.revoke.title")}</DialogTitle>
            <DialogDescription className="text-body text-fg-muted">
              {revoking?.owner
                ? t("admin.tokens.revoke.body", { name: revoking.name, owner: revoking.owner.name })
                : t("settings.tokens.revoke.body", { name: revoking?.name ?? "" })}
            </DialogDescription>
          </DialogHeader>
          {failed && <p role="alert" className="text-meta text-danger">{t("settings.tokens.revoke.error")}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close} disabled={pending}>
              {t("common.cancel")}
            </Button>
            <Button type="button" variant="destructive" onClick={confirm} disabled={pending || offlineReadOnly} title={offlineHint}>
              {t("settings.tokens.revoke.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
