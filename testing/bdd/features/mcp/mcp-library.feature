# Sacred Fire Songs – Playlists and favourites over MCP (Story 8.1.7, issue #713)
# Version: 1.0 | Date: Dec 8, 2026
#
# Living Gherkin description of the library tools of /api/mcp (Epic 8.1 #681, Tier 2). Layering:
#   @seed – the MCP SDK client against the real route handler and the local Supabase API: real token lookup, real
#           session JWT, real row-level security. Each scenario makes its own accounts and songs and removes them.
#
# "Shared with me" = another member's public playlist: the only way a playlist reaches someone else.
#
# Run: npm run test:bdd:seed
#
# Changelog
#   1.0 – Dec 8, 2026 – Initial catalogue for the Story 8.1.7 acceptance criteria.

@mcp @story-8.1.7
Feature: An AI assistant reads and builds my playlists and favourites
  As a Member, I want my AI assistant to read and build my playlists and favourites,
  so that I can plan a circle by talking to it.

  @seed @mcp-library
  Scenario Outline: A client reads my playlists and those shared with me
    Given a library <role> whose client has the scopes "library:read"
    And my playlist "Mine" holds the songs "Agua, Fuego"
    And another member has the public playlist "Shared" with the songs "Tierra"
    And another member has the private playlist "Hidden" with the songs "Viento"
    When the client lists the playlists
    Then of those playlists it gets "Mine, Shared"
    And "Mine" is mine and "Shared" is read-only
    When the client opens the playlist "Mine"
    Then it gets the songs "Agua, Fuego" in that order
    And the answer links to the playlist "Mine"
    When the client opens the playlist "Hidden"
    Then the tool answers "not found: playlist"

    Examples:
      | role   |
      | member |
      | admin  |
