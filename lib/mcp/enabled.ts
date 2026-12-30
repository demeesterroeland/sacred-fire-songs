import { FEATURES, type Features } from "@/lib/features";

/**
 * MCP is on only when both switches are (Epic 8.1, #681): the product switch `FEATURES.mcp`
 * and the server env `MCP_ENABLED=true`, so a self-hosted install is off by default.
 * `MCP_ENABLED` exists on the server only: Server Components pass the result to the client.
 */
export function effectiveFeatures(
  features: Features = FEATURES,
  env: Record<string, string | undefined> = process.env,
): Features {
  return { ...features, mcp: features.mcp && env.MCP_ENABLED === "true" };
}
