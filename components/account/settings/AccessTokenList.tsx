"use client";

import { useLocale } from "@/context/LocaleContext";
import { LOCALE_DATE_TAGS } from "@/lib/i18n";
import { tokenStatus } from "@/lib/tokens/status";
import type { AccessToken } from "@/lib/tokens/types";

/** The member's tokens: only metadata, the token itself can never be shown again (Story 8.1.2, #708). */
export default function AccessTokenList({ tokens }: { tokens: AccessToken[] | null }) {
  const { t, locale } = useLocale();
  // A fixed time zone, so the server render and the browser agree on the day.
  const format = new Intl.DateTimeFormat(LOCALE_DATE_TAGS[locale], { dateStyle: "medium", timeZone: "UTC" });
  const date = (iso: string) => format.format(new Date(iso));

  return (
    <div className="space-y-3">
      <h3 className="text-row font-semibold text-fg">{t("settings.tokens.list.heading")}</h3>
      {tokens === null ? (
        <p role="alert" className="text-meta text-danger">{t("settings.tokens.list.error")}</p>
      ) : tokens.length === 0 ? (
        <p className="text-meta text-fg-muted">{t("settings.tokens.list.empty")}</p>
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
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
