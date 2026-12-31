"use client";

import { useSyncExternalStore } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { PreferenceRow } from "@/components/account/settings/PreferenceRow";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/context/LocaleContext";
import { useUserPreferences } from "@/context/UserPreferencesContext";
import { useAuth } from "@/hooks/useAuth";
import { useOfflineReadOnly } from "@/hooks/useOfflineReadOnly";
import { LOCALE_DATE_TAGS, type Locale, type TranslateFn } from "@/lib/i18n";
import { IDLE, librarySync, type LibraryStatus } from "@/lib/offline/librarySync";

/** What the status says, one sentence per line: the copy itself, and what is wrong with it. */
function statusLines({ syncing, meta, failed }: LibraryStatus, t: TranslateFn, locale: Locale): string[] {
  if (syncing) return [t("settings.prefs.offlineMode.syncing")];
  const lines: string[] = [];
  if (meta?.syncedAt) {
    const tag = LOCALE_DATE_TAGS[locale];
    lines.push(
      t("settings.prefs.offlineMode.status", {
        time: new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeStyle: "short" }).format(new Date(meta.syncedAt)),
        count: new Intl.NumberFormat(tag).format(meta.songCount),
        size: new Intl.NumberFormat(tag, { style: "unit", unit: "megabyte", maximumFractionDigits: 1 }).format(meta.bytesApprox / 1e6),
      }),
    );
  } else {
    lines.push(t("settings.prefs.offlineMode.empty"));
  }
  if (meta?.partial === "storage-full") lines.push(t("settings.prefs.offlineMode.storageFull"));
  if (meta?.partial === "interrupted") lines.push(t("settings.prefs.offlineMode.interrupted"));
  if (failed) lines.push(t("settings.prefs.offlineMode.failed"));
  return lines;
}

/**
 * Offline Mode (Story 4.3.4, #360): keep the songs on this device or not, what is stored, and "Sync now". Turning it
 * off removes the copy (`OfflineLibrarySync` in the root layout does that), so without a connection it is greyed out.
 */
export default function OfflineLibraryRow() {
  const { t, locale } = useLocale();
  const { preferences, setPreference } = useUserPreferences();
  const { readOnly, hint } = useOfflineReadOnly();
  const { user } = useAuth();
  const status = useSyncExternalStore(librarySync.subscribe, librarySync.getStatus, () => IDLE);
  const enabled = preferences.offlineLibrary;

  const syncNow = () => {
    if (readOnly || !user) return;
    void librarySync.syncNow({ id: user.id, displayName: user.full_name ?? null, role: user.role });
  };

  return (
    <PreferenceRow
      icon={<WifiOff className="w-5 h-5" aria-hidden="true" />}
      label={t("settings.prefs.offlineMode")}
      description={t("settings.prefs.offlineMode.description")}
      checked={enabled}
      onCheckedChange={(on) => {
        if (!readOnly) setPreference("offlineLibrary", on);
      }}
      disabled={readOnly}
      title={hint}
    >
      {enabled && (
        <>
          <div role="status" className="mt-2 space-y-1 text-meta text-fg-muted">
            {statusLines(status, t, locale).map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" className="mt-3" onClick={syncNow} disabled={readOnly || !user || status.syncing} title={hint}>
            <RefreshCw aria-hidden="true" />
            {t("settings.prefs.offlineMode.syncNow")}
          </Button>
        </>
      )}
    </PreferenceRow>
  );
}
