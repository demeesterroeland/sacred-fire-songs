import { createClient } from "@/lib/supabase/server";
import GuestGate from "@/components/common/GuestGate";
import AccountSettings from "@/components/account/settings/AccountSettings";
import { parseSettingsTab } from "@/lib/account/settingsTabs";
import { accountDeletionEnabled } from "@/lib/admin/scheduler";
import { effectiveFeatures } from "@/lib/mcp/enabled";
import { fetchMcpSwitch, listAccessTokens } from "@/lib/tokens/serverQueries";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const features = effectiveFeatures();
  const initialTab = parseSettingsTab((await searchParams).tab, features);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    const next = initialTab === "profile" ? "/account/settings" : `/account/settings?tab=${initialTab}`;
    return (
      <div className="flex-1 overflow-y-auto p-4">
        <GuestGate feature="settings" next={next} />
      </div>
    );
  }

  // Fetch profile data
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  // Story 8.1.2 (#708): read only while MCP is on; a failed read must not take the other tabs down.
  const tokens = features.mcp
    ? await listAccessTokens(supabase, user.id).catch((error) => {
        console.error("[settings] access tokens", error);
        return null;
      })
    : [];

  // Story 8.1.9 (#915): an unreadable switch counts as on here; the database still refuses a new token.
  const mcpSwitchedOff = features.mcp && (await fetchMcpSwitch(supabase)) === false;

  return (
    <div className="flex-1 overflow-y-auto">
      <AccountSettings
        user={user}
        profile={profile}
        initialTab={initialTab}
        mcpEnabled={features.mcp}
        tokens={tokens}
        mcpSwitchedOff={mcpSwitchedOff}
        deletionEnabled={accountDeletionEnabled()}
      />
    </div>
  );
}
