# Sacred Fire Songs – admin view of access tokens and the global MCP switch (Story 8.1.9, issue #915)
# Version: 1.0 | Date: Dec 9, 2026
#
# Layering:
#   @unit – steps in testing/bdd/steps/mcp/mcp-admin.steps.ts over lib/mcp/handler.ts; details in Vitest:
#           testing/unit/tests/lib/mcp/killSwitch.test.ts, lib/admin/accessTokens.test.ts,
#           app/actions/adminAccessTokens.test.ts and components/admin/adminAccessTokens.test.tsx.
#   @seed – the MCP SDK client against the real route handler, and an admin's own session against the local
#           Supabase API. Who may revoke and switch: supabase/tests/database/mcp_switch.test.sql.
#
# Run: npm run test:bdd:unit, npm run test:bdd:seed
#
# Changelog
#   1.0 – Dec 9, 2026 – Initial catalogue for the Story 8.1.9 acceptance criteria.

@mcp @story-8.1.9
Feature: An admin responds to abuse of access tokens
  As an Admin, I want to view and revoke any access token and switch MCP off globally,
  so that I can respond to abuse.

  @unit
  Scenario: A switched-off server looks at no token
    Given an MCP server that an admin switched off
    When a client with a token connects
    Then the HTTP answer is 503 with the reason "mcp_disabled"
    And no token was looked up

  @seed
  Scenario: Admin revokes another member's token
    Given MCP is enabled and "member@sfs.example" connects a client with the scopes "songs:read"
    When "admin@sfs.example" revokes that token in the admin view
    Then the admin view shows the token of "member@sfs.example" as "revoked"
    And the next call of the client is refused with 401

  @seed
  Scenario: Admin switches MCP off globally
    Given MCP is enabled and "member@sfs.example" connects a client with the scopes "songs:read"
    When "admin@sfs.example" switches MCP off
    Then the next call of the client is refused with 503
    And "member@sfs.example" cannot create a new token
    When "admin@sfs.example" switches MCP on
    Then the client can list the tools again
