# Sacred Fire Songs – MCP endpoint /api/mcp (Story 8.1.4, issue #710)
# Version: 1.0 | Date: Dec 8, 2026
#
# Living Gherkin description of the endpoint AI clients connect to (Epic 8.1 #681). Layering:
#   @unit – Cucumber steps in testing/bdd/steps/mcp/mcp-endpoint.steps.ts over lib/mcp/handler.ts with in-memory
#           callers and tools; details in Vitest: testing/unit/tests/lib/mcp/handler.test.ts, pagination.test.ts,
#           getSong.test.ts and testing/unit/tests/app/api/mcpRoute.test.ts.
#   @seed – the MCP SDK client against the real route handler and the local Supabase API: real token lookup, real
#           session JWT, real row-level security. The token is stored for the scenario and deleted after it.
#
# Run: npm run test:bdd:unit, npm run test:bdd:seed
#
# Changelog
#   1.0 – Dec 8, 2026 – Initial catalogue for the Story 8.1.4 acceptance criteria.

@mcp @story-8.1.4
Feature: An AI client connects to the MCP endpoint
  As a Member, I want the app to offer an MCP endpoint,
  so that my AI client can connect to Sacred Fire Songs.

  @unit
  Scenario: Self-hosters keep MCP off by default
    Given a fresh install without MCP configuration
    Then "/api/mcp" answers 404

  @unit
  Scenario: A tool that needs a token asks for one
    Given an MCP server with a tool for the scope "library:write"
    When a client without a token calls that tool
    Then the HTTP answer is 401 with a "WWW-Authenticate" header that starts with "Bearer"

  @unit
  Scenario: Clients that could not be checked come back spread out
    Given an MCP server that cannot check tokens right now
    When 50 clients with a token connect
    Then each gets 503 with a "Retry-After" of 1 to 3 seconds
    And they are not all told the same number of seconds

  @unit
  Scenario: No bulk export
    Given an MCP server with a list tool over 120 songs
    When a client asks that tool for 10000 results
    Then it gets 50 results and a cursor for the next page

  @seed
  Scenario: A client lists the tools it may use
    Given MCP is enabled and "member@sfs.example" connects a client with the scopes "songs:read"
    When the client lists the tools
    Then it sees the tool "get_song"
    And it sees no tool that writes

  @seed
  Scenario: A token reads its owner's private song and nobody else's
    Given MCP is enabled and "member@sfs.example" connects a client with the scopes "songs:read"
    When the client asks for a private song of "member@sfs.example"
    Then it gets that song
    When the client asks for a private song of another member
    Then the answer is "not found: song"

  @seed
  Scenario: Anonymous clients see the public catalog only
    Given MCP is enabled and a client connects without a token
    When the client asks for a public song
    Then it gets that song
    When the client asks for a private song of "member@sfs.example"
    Then the answer is "not found: song"

  @seed
  Scenario: A revoked token stops a connected client at once
    Given MCP is enabled and "member@sfs.example" connects a client with the scopes "songs:read"
    When the token is revoked
    Then the next call of the client is refused with 401
