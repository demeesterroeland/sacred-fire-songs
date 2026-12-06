"use client";

import { useSyncExternalStore } from "react";
import { useLocale } from "@/context/LocaleContext";

const subscribe = () => () => {};

/** The address an AI client needs. Taken from the page's own origin, so every install shows its own. */
export default function AccessTokenConnectHint() {
  const { t } = useLocale();
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "https://<your-host>");
  const code = "block break-all select-all rounded-control border border-line bg-surface px-3 py-2 text-caption text-fg";

  return (
    <div className="space-y-2">
      <h3 className="text-row font-semibold text-fg">{t("settings.tokens.connect.heading")}</h3>
      <p className="text-meta text-fg-muted">{t("settings.tokens.connect.body")}</p>
      <code className={code}>{`${origin}/api/mcp`}</code>
      <code className={code}>{"Authorization: Bearer <your-token>"}</code>
    </div>
  );
}
