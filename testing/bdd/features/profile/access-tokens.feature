# Version: 1.0 | Date: Dec 6, 2026
# Changelog
# 1.0 | Dec 6, 2026 | Story 8.1.2 (#708): access tokens settings tab.
#
# Layering:
#   @unit – Cucumber steps over lib/mcp/enabled.ts, lib/account/settingsTabs.ts and lib/tokens/status.ts
#           (testing/bdd/steps/profile/access-tokens.steps.ts); create, one-time reveal, list and revoke are
#           covered by testing/unit/tests/components/account/accessTokensSettings.test.tsx (Vitest, RTL).
#   @e2e  – testing/e2e/tests/profile/access-tokens.spec.ts (MCP off, the default).
@story-8.1.2
Feature: Access tokens in the settings
  As a Member
  I want to create, see and revoke access tokens in my settings
  So that I can connect an AI assistant and cut it off again

  @unit
  Scenario: The tab is offered when MCP is switched on
    Given the MCP product switch is on and the server has MCP_ENABLED "true"
    Then the Settings tabs include "tokens"

  @unit
  Scenario: Self-hosters keep MCP off by default
    Given a fresh install without MCP configuration
    Then the Settings tabs do not include "tokens"
    And the Settings tab for "tokens" opens Profile

  @unit
  Scenario: A revoked token is shown as revoked
    Given an access token that was revoked
    Then the token status is "revoked"

  @e2e
  @scenario:8.1.2-tab-hidden-when-mcp-off
  Scenario: The tab is hidden when MCP is off
    Given a signed-in member and MCP switched off
    When they open Account Settings with the tab "tokens"
    Then there is no "Access tokens" tab and Profile is shown
