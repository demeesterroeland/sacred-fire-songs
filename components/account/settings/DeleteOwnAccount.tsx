"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import DeleteAccountDialog from "@/components/account/DeleteAccountDialog";
import { useLocale } from "@/context/LocaleContext";
import { ACCOUNT_DELETION_NOTICE } from "@/lib/auth/notice";

/** A member deletes their own account (Story 3.6.14, #912). The server has signed them out when this leaves the page. */
export default function DeleteOwnAccount({ userId, email }: { userId: string; email: string }) {
  const { t } = useLocale();
  const router = useRouter();

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold flex items-center gap-2 text-fg">
        <Trash2 className="w-5 h-5 text-fg-muted" aria-hidden="true" />
        {t("settings.privacy.deleteAccount")}
      </h2>
      <p className="text-body text-fg-muted">{t("deletion.member.intro")}</p>
      <DeleteAccountDialog
        userId={userId}
        email={email}
        label={t("deletion.confirm")}
        title={t("settings.privacy.deleteAccount")}
        intro={t("deletion.member.intro")}
        details={[t("deletion.member.keeps"), t("deletion.member.removes")]}
        onRequested={() => router.replace(`/auth/login?message=${ACCOUNT_DELETION_NOTICE}`)}
        testId="delete-own-account"
      />
    </div>
  );
}
