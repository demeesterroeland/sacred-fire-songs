# Sacred Fire Songs – Playlists and favourites over MCP (Story 8.1.7, issue #713)
# Version: 1.1 | Date: Dec 10, 2026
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
#   1.1 – Dec 10, 2026 – #681: a refused change answers "forbidden", the one code for a refusal.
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

  @seed @mcp-library
  Scenario: A client creates a playlist, private unless it asks otherwise
    Given a library member whose client has the scopes "library:write"
    When the client creates the playlist "Saturday circle" described as "Full moon"
    Then I have a private playlist "Saturday circle" described as "Full moon"
    And the answer links to the playlist "Saturday circle"
    When the client creates a public playlist "Open circle"
    Then "Open circle" is stored as public
    When the client creates the playlist "My Favorites"
    Then the tool answers "invalid input: this name is used by the app itself"

  @seed @mcp-library
  Scenario: Read scope cannot write
    Given a library member whose client has the scopes "library:read"
    When the client creates the playlist "Saturday circle"
    Then the call is refused for its scope
    And I have no playlist

  @seed @mcp-library
  Scenario: Build a playlist
    Given a library member whose client has the scopes "library:write"
    And the songs "Agua, Fuego, Tierra" exist
    When the client creates the playlist "Saturday circle"
    And the client adds "Agua, Fuego, Tierra" to "Saturday circle"
    Then it gets the songs "Agua, Fuego, Tierra" in that order
    And I have a private playlist "Saturday circle" holding "Agua, Fuego, Tierra"
    And the answer links to the playlist "Saturday circle"

  @seed @mcp-library
  Scenario: No duplicates
    Given a library member whose client has the scopes "library:write"
    And my playlist "Saturday circle" holds the songs "Agua"
    And the songs "Fuego" exist
    When the client adds "Agua, Fuego, Fuego" to "Saturday circle"
    Then I have a private playlist "Saturday circle" holding "Agua, Fuego"

  @seed @mcp-library
  Scenario: A song that is not there adds nothing
    Given a library member whose client has the scopes "library:write"
    And my playlist "Saturday circle" holds the songs "Agua"
    And the songs "Fuego" exist
    When the client adds "Fuego" and an unknown song to "Saturday circle"
    Then the tool answers "not found: song"
    And I have a private playlist "Saturday circle" holding "Agua"

  @seed @mcp-library
  Scenario Outline: Someone else's playlist is read-only
    Given a library <role> whose client has the scopes "library:write"
    And another member has the public playlist "Shared" with the songs "Tierra"
    And the songs "Agua" exist
    When the client adds "Agua" to "Shared"
    Then the tool answers "forbidden: this playlist belongs to another member and is read-only"
    And "Shared" still holds "Tierra"

    Examples:
      | role   |
      | member |
      | admin  |

  @seed @mcp-library
  Scenario: A client removes songs from my playlist
    Given a library member whose client has the scopes "library:write"
    And my playlist "Saturday circle" holds the songs "Agua, Fuego, Tierra"
    And another member has the public playlist "Shared" with the songs "Agua"
    When the client removes "Fuego" from "Saturday circle"
    Then it gets the songs "Agua, Tierra" in that order
    And the answer links to the playlist "Saturday circle"
    When the client removes "Agua" from "Shared"
    Then the tool answers "forbidden: this playlist belongs to another member and is read-only"
    And "Shared" still holds "Agua"

  @seed @mcp-library
  Scenario: A client reorders my playlist
    Given a library member whose client has the scopes "library:write"
    And my playlist "Saturday circle" holds the songs "Agua, Fuego, Tierra"
    When the client reorders "Saturday circle" as "Tierra, Agua, Fuego"
    Then it gets the songs "Tierra, Agua, Fuego" in that order
    And "Saturday circle" still holds "Tierra, Agua, Fuego"
    When the client reorders "Saturday circle" as "Agua, Fuego"
    Then the tool answers "invalid input: song_ids must list every song of the playlist exactly once"
    And "Saturday circle" still holds "Tierra, Agua, Fuego"

  @seed @mcp-library
  Scenario: A client marks and reads favourites
    Given a library member whose client has the scopes "library:read,library:write"
    And the songs "Agua, Fuego" exist
    When the client lists the favourites
    Then the favourites are ""
    When the client marks "Agua" as a favourite
    And the client marks "Fuego" as a favourite
    And the client marks "Agua" as a favourite
    Then the answer links to my favourites
    When the client lists the favourites
    Then the favourites are "Agua, Fuego"
    When the client unmarks "Agua" as a favourite
    And the client lists the favourites
    Then the favourites are "Fuego"

  @seed @mcp-library
  Scenario Outline: A client reads what I viewed recently, and nobody else's history
    Given a library <role> whose client has the scopes "library:read"
    And I viewed "Agua" and later "Fuego"
    And another member viewed "Tierra"
    When the client asks what I viewed recently
    Then it gets the songs "Fuego, Agua" in that order

    Examples:
      | role   |
      | member |
      | admin  |

  @seed @mcp-library
  Scenario: A song I can no longer see stays in my playlist
    Given a library member whose client has the scopes "library:read,library:write"
    And my playlist "Saturday circle" holds the songs "Agua, Fuego, Tierra"
    And "Fuego" is no longer public
    When the client reorders "Saturday circle" as "Tierra, Agua"
    Then it gets the songs "Tierra, Agua" followed by one song without a title
    And "Saturday circle" still holds "Tierra, Agua, Fuego"
