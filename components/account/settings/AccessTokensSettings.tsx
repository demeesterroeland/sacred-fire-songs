"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, KeyRound, Loader2 } from "lucide-react";
import { createAccessTokenAction } from "@/app/actions/accessTokens";
import AccessTokenConnectHint from "@/components/account/settings/AccessTokenConnectHint";
import AccessTokenList from "@/components/account/settings/AccessTokenList";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { useLocale } from "@/context/LocaleContext";
import { useOfflineReadOnly } from "@/hooks/useOfflineReadOnly";
import type { TranslationKey } from "@/lib/i18n";
import {
  DEFAULT_EXPIRY_DAYS,
  EXPIRY_DAYS,
  OFFERED_SCOPES,
  TOKEN_NAME_MAX,
  type TokenScope,
} from "@/lib/tokens/options";
import type { AccessToken, CreateTokenError } from "@/lib/tokens/types";

const SCOPE_LABEL: Record<TokenScope, TranslationKey> = {
  "songs:read": "settings.tokens.scope.songsRead",
  "library:read": "settings.tokens.scope.libraryRead",
  "library:write": "settings.tokens.scope.libraryWrite",
};

interface Props {
  /** The member's tokens, newest first; null when they could not be loaded. */
  tokens: AccessToken[] | null;
  /** An admin switched MCP off for everyone (Story 8.1.9, #915): nothing can be created. */
  switchedOff?: boolean;
}

/** Settings → Access tokens (Story 8.1.2, #708): connect an AI assistant and cut it off again. */
export default function AccessTokensSettings({ tokens, switchedOff = false }: Props) {
  const { t } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const router = useRouter();
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState<TokenScope[]>(["songs:read"]);
  const [days, setDays] = useState<number>(DEFAULT_EXPIRY_DAYS);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<CreateTokenError | null>(null);
  // The plain token lives only here, only until the dialog closes.
  const [secret, setSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);

  const ready = name.trim().length > 0 && scopes.length > 0;

  const toggleScope = (scope: TokenScope, on: boolean) =>
    setScopes((current) => OFFERED_SCOPES.filter((s) => (s === scope ? on : current.includes(s))));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (offlineReadOnly || !ready || pending) return;
    setPending(true);
    setError(null);
    try {
      const result = await createAccessTokenAction({ name: name.trim(), scopes, expiresInDays: days });
      if (result.ok) {
        setSecret(result.token);
        setName("");
        router.refresh();
      } else {
        setError(result.error);
      }
    } catch {
      setError("failed");
    } finally {
      setPending(false);
    }
  };

  const copy = async () => {
    if (!secret) return;
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
    } catch {
      /* the token stays visible and selectable */
    }
  };

  const closeReveal = () => {
    setSecret(null);
    setCopied(false);
  };

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-xl font-bold flex items-center gap-2 text-fg">
          <KeyRound className="w-5 h-5 text-fg-muted" aria-hidden="true" />
          {t("settings.tokens.heading")}
        </h2>
        <p className="text-meta text-fg-muted">{t("settings.tokens.intro")}</p>
      </div>

      {switchedOff ? (
        <p role="status" className="rounded-panel border border-line bg-surface p-4 text-body text-fg">
          {t("settings.tokens.switchedOff")}
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="token-name" className="text-meta font-semibold text-fg-muted">
              {t("settings.tokens.name")}
            </label>
            <input
              ref={nameInput}
              id="token-name"
              type="text"
              value={name}
              maxLength={TOKEN_NAME_MAX}
              autoComplete="off"
              placeholder={t("settings.tokens.namePlaceholder")}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-tap bg-surface border border-line-strong px-4 py-2.5 rounded-control text-body text-fg"
            />
          </div>

          <fieldset className="space-y-1">
            <legend className="text-meta font-semibold text-fg-muted">{t("settings.tokens.scopes")}</legend>
            {OFFERED_SCOPES.map((scope) => (
              <label key={scope} className="flex min-h-tap items-center gap-3 cursor-pointer">
                <Checkbox
                  checked={scopes.includes(scope)}
                  onCheckedChange={(on) => toggleScope(scope, on === true)}
                  className="h-5 w-5 border-line-strong data-[state=checked]:bg-accent data-[state=checked]:text-on-accent"
                />
                <span className="text-body text-fg">
                  {t(SCOPE_LABEL[scope])} <code className="text-caption text-fg-muted">{scope}</code>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="space-y-2">
            <p className="text-meta font-semibold text-fg-muted" aria-hidden="true">{t("settings.tokens.expiry")}</p>
            <Segmented
              aria-label={t("settings.tokens.expiry")}
              options={EXPIRY_DAYS.map((d) => ({ value: String(d), label: t("settings.tokens.days", { count: d }) }))}
              value={String(days)}
              onChange={(value) => setDays(Number(value))}
              className="w-fit"
            />
          </div>

          {error && (
            <p role="alert" className="text-meta text-danger">{t(`settings.tokens.error.${error}`)}</p>
          )}

          <Button type="submit" disabled={!ready || pending || offlineReadOnly} title={offlineHint} className="w-full sm:w-auto">
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            {t("settings.tokens.create")}
          </Button>
        </form>
      )}

      <hr className="border-line" />

      <AccessTokenList tokens={tokens} />

      <hr className="border-line" />

      <AccessTokenConnectHint />

      <Dialog open={secret !== null} onOpenChange={(open) => !open && closeReveal()}>
        <DialogContent
          className="max-w-md rounded-panel border border-line bg-surface p-6 text-fg shadow-sheet"
          // A stray tap beside the dialog must not throw away a token that cannot be shown again.
          onInteractOutside={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            nameInput.current?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-row font-semibold text-fg">{t("settings.tokens.reveal.title")}</DialogTitle>
            <DialogDescription className="text-body font-medium text-danger">
              {t("settings.tokens.reveal.warning")}
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2">
            <code className="flex-1 min-w-0 break-all select-all rounded-control border border-line bg-bg px-3 py-2 text-body text-fg">
              {secret}
            </code>
            <Button type="button" variant="outline" size="icon" onClick={copy} aria-label={t("settings.tokens.reveal.copy")}>
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            </Button>
          </div>
          <p role="status" className="min-h-5 text-caption text-fg-muted">
            {copied ? t("settings.tokens.reveal.copied") : ""}
          </p>
          <DialogFooter>
            <Button type="button" onClick={closeReveal}>{t("settings.tokens.reveal.done")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
