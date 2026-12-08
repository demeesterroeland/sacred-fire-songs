# Sacred Fire Songs – MCP set-up and self-hosting guides (Story 8.1.10, issue #916)
# Version: 1.0 | Date: Dec 9, 2026
#
# The guides a member and a self-hoster follow (Epic 8.1 #681). The @unit steps in
# testing/bdd/steps/mcp/mcp-setup-guides.steps.ts read the Markdown files and compare what they promise with the
# code (tool names, scopes, rate limits), so the guides cannot drift from the server unnoticed. They also
# check that no guide names a private host and that the token check reads the database.
#
# Run: npm run test:bdd:unit
#
# Changelog
#   1.0 – Dec 9, 2026 – Initial catalogue for the Story 8.1.10 acceptance criteria.

@mcp @story-8.1.10
Feature: Guides to set up an AI client and to host MCP
  As a Member or Self-hoster, I want clear set-up and self-hosting docs,
  so that I can connect my AI client or host MCP safely.

  @unit
  Scenario: Client set-up guide covers supported clients without private hosts
    When a member opens the MCP client set-up guide
    Then it shows configuration examples for Claude Code, Cursor and Claude Desktop
    And all URLs use a generic placeholder like "<your-host>"

  @unit
  Scenario: The client guide names the tools and scopes the server has
    When a member opens the MCP client set-up guide
    Then its tool table names exactly the tools of the server
    And it names the scopes "songs:read", "library:read" and "library:write"

  @unit
  Scenario: A self-hoster learns how to switch MCP on
    When a self-hoster opens the MCP self-hosting guide
    Then it explains the settings "MCP_ENABLED", "SUPABASE_JWT_SECRET", "SUPABASE_SECRET_KEY", "MCP_TRUST_PROXY" and "SITE_URL"
    And it says that without "MCP_ENABLED=true" the endpoint answers 404

  @unit
  Scenario: The self-hosting guide names no private host
    When a self-hoster opens the MCP self-hosting guide
    Then all URLs use a generic placeholder like "<your-host>"

  @unit
  Scenario: A self-hoster can tell that the JWT secret does not fit the database
    When a self-hoster opens the MCP self-hosting guide
    Then its token check calls the tool "list_songbooks"
    And it says that "internal error" in that answer can mean "SUPABASE_JWT_SECRET" is wrong

  @unit
  Scenario: A self-hoster learns the rate limits the server applies
    When a self-hoster opens the MCP self-hosting guide
    Then its rate limit table has the numbers of the server
    And it says that without "MCP_TRUST_PROXY" all callers share the limit for calls without a token
