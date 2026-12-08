import { FEATURES, type Features } from "@/lib/features";

export type SettingsTab = "profile" | "account" | "preferences" | "tokens" | "privacy";

/** Access tokens also need the server env `MCP_ENABLED`, so they show only when the caller passes `effectiveFeatures()`. */
const WITHOUT_SERVER_ENV: Features = { ...FEATURES, mcp: false };

/** Tabs a member can open. "Privacy & Data" stays hidden while `privacySettings` is off (Story 6.1.5, #389). */
export function visibleSettingsTabs(features: Features = WITHOUT_SERVER_ENV): SettingsTab[] {
  const tabs: SettingsTab[] = ["profile", "account", "preferences"];
  if (features.mcp) tabs.push("tokens");
  if (features.privacySettings) tabs.push("privacy");
  return tabs;
}

/**
 * Maps the `?tab=` query value to a settings tab; unknown or hidden values open Profile.
 * Lives outside the "use client" AccountSettings module so the server page can call it.
 */
export function parseSettingsTab(
  value: string | string[] | undefined,
  features: Features = WITHOUT_SERVER_ENV,
): SettingsTab {
  const tab = Array.isArray(value) ? value[0] : value;
  return visibleSettingsTabs(features).find((id) => id === tab) ?? "profile";
}
