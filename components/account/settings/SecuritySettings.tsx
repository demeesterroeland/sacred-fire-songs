"use client";

import { useState } from "react";
import { User } from "@supabase/supabase-js";
import { Mail, Lock, LogOut, Loader2 } from "lucide-react";
import DeleteOwnAccount from "@/components/account/settings/DeleteOwnAccount";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useLocale } from "@/context/LocaleContext";
import { useOfflineReadOnly } from "@/hooks/useOfflineReadOnly";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { librarySync } from "@/lib/offline/librarySync";
import { PASSWORD_SET_FLAG } from "@/lib/auth/invitePassword";

interface SecuritySettingsProps {
  user: User;
  /** Resolved on the server (`accountDeletionEnabled`). */
  deletionEnabled?: boolean;
}

export default function SecuritySettings({ user, deletionEnabled = false }: SecuritySettingsProps) {
  const { t } = useLocale();
  const { readOnly: offlineReadOnly, hint: offlineHint } = useOfflineReadOnly();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const supabase = createClient();

  const handleUpdatePassword = async () => {
    if (offlineReadOnly) return;
    if (newPassword !== confirmPassword) {
      toast.error(t("settings.security.mismatch"));
      return;
    }

    setIsUpdating(true);
    try {
      // `password_set`: an invited person who has not given a name yet is not asked for a password again there.
      const { error } = await supabase.auth.updateUser({ password: newPassword, data: { [PASSWORD_SET_FLAG]: true } });
      if (error) throw error;
      toast.success(t("settings.security.success"));
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error('[settings]', error);
      toast.error(t("settings.security.error"));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleLogoutAll = async () => {
    if (offlineReadOnly) return;
    try {
      const { error } = await supabase.auth.signOut({ scope: 'global' });
      if (error) throw error;
      // The songs saved on this device (#360). When it fails, the next page without a session tries again.
      await librarySync.wipe().catch((wipeError) => console.error('[offline library] wipe failed', wipeError));
      window.location.href = "/auth/login";
    } catch {
      toast.error(t("settings.security.signOutAllError"));
    }
  };

  return (
    <section className="space-y-8">
      {/* Email Address */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-fg">
          <Mail className="w-5 h-5 text-fg-muted" aria-hidden="true" />
          {t("field.email.label")}
        </h2>
        <input
          type="email"
          value={user.email}
          disabled
          aria-label={t("field.email.label")}
          className="w-full min-h-tap bg-surface border border-line px-4 py-2.5 rounded-control text-fg-muted opacity-70 cursor-not-allowed"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => toast.info(t("settings.profile.emailNote"))}
          className="w-full sm:w-auto"
        >
          {t("settings.security.changeEmail")}
        </Button>
        <p className="text-caption text-fg-subtle">{t("settings.security.emailReverifyHint")}</p>
      </div>

      <hr className="border-line" />

      {/* Password */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-fg">
          <Lock className="w-5 h-5 text-fg-muted" aria-hidden="true" />
          {t("settings.security.changePassword")}
        </h2>

        <div className="space-y-2">
          <label htmlFor="security-new-password" className="text-meta font-semibold text-fg-muted">{t("settings.security.newPassword")}</label>
          <PasswordInput
            id="security-new-password"
            placeholder={t("field.password.placeholder")}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="h-auto w-full min-h-tap bg-surface border-line-strong px-4 py-2.5 rounded-control text-fg shadow-none md:text-base transition-colors"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="security-confirm-password" className="text-meta font-semibold text-fg-muted">{t("settings.security.confirmPassword")}</label>
          <PasswordInput
            id="security-confirm-password"
            placeholder={t("field.password.placeholder")}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="h-auto w-full min-h-tap bg-surface border-line-strong px-4 py-2.5 rounded-control text-fg shadow-none md:text-base transition-colors"
          />
        </div>

        <Button
          type="button"
          onClick={handleUpdatePassword}
          disabled={isUpdating || !newPassword || offlineReadOnly}
          title={offlineHint}
          className="w-full sm:w-auto"
        >
          {isUpdating && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {isUpdating ? t("settings.security.updating") : t("settings.security.updatePassword")}
        </Button>
      </div>

      <hr className="border-line" />

      <div className="pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleLogoutAll}
          disabled={offlineReadOnly}
          title={offlineHint}
          className="w-full md:w-auto text-danger border-line hover:bg-surface-2 hover:text-danger"
        >
          <LogOut className="w-5 h-5" aria-hidden="true" />
          {t("settings.security.signOutAll")}
        </Button>
      </div>

      {deletionEnabled && user.email && (
        <>
          <hr className="border-line" />
          <DeleteOwnAccount userId={user.id} email={user.email} />
        </>
      )}
    </section>
  );
}
