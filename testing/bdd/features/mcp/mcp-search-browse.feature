# Sacred Fire Songs – MCP search and browse tools (Story 8.1.5, issue #711)
# Version: 1.0 | Date: Dec 8, 2026
#
# Living Gherkin description of the tools, the resource and the prompt an AI assistant uses to find songs
# (Epic 8.1 #681, Tier 1, scope songs:read). Layering:
#   @unit – Cucumber steps in testing/bdd/steps/mcp/mcp-search-browse.steps.ts over lib/mcp/handler.ts and the real
#           tools with an in-memory catalog; details in Vitest: testing/unit/tests/lib/mcp/searchSongs.test.ts,
#           getSong.test.ts, listCategories.test.ts, songbooks.test.ts, listArtists.test.ts, songResource.test.ts and
#           planPlaylist.test.ts.
#   @seed – the MCP SDK client against the real route handler and the local Supabase API: real queries and real
#           row-level security. The songs are stored for the scenario and deleted after it.
#
# Run: npm run test:bdd:unit, npm run test:bdd:seed
#
# Changelog
#   1.0 – Dec 8, 2026 – Initial catalogue for the Story 8.1.5 acceptance criteria.

@mcp @story-8.1.5
Feature: An AI assistant searches and browses the songbook
  As a Member, I want my AI assistant to search and browse the songbook,
  so that it can find songs by words, language, theme or songbook.

  @unit
  Scenario: Search with filters
    Given public songs in Spanish and English about "water"
    When a client calls "search_songs" with query "agua" and language "es"
    Then only matching Spanish songs are returned with their web links

  @unit
  Scenario: Results are paged
    Given a catalog with 120 songs
    When a client asks "search_songs" for 10000 results
    Then at most the page-size cap is returned with a cursor for the next page

  @unit
  Scenario: A merged song still resolves
    Given song A was linked as a version of song B
    When a client calls "get_song" with song A's id
    Then song B is returned

  @seed
  Scenario: A token finds its owner's private songs and nobody else's
    Given MCP is enabled and "member@sfs.example" connects a client with the scopes "songs:read"
    And a public song, a private song of "member@sfs.example" and one of another member, all in Spanish
    When the client searches for them in the language "es"
    Then it finds the public song and the member's private song only

  @seed
  Scenario: Anonymous clients find public songs only, also through an old song id
    Given MCP is enabled and a client connects without a token
    And a public song, a private song of "member@sfs.example" and one of another member, all in Spanish
    And an old song id that was linked into the public song
    When the client searches for them in the language "es"
    Then it finds the public song only
    When a client calls "get_song" with song A's id
    Then song B is returned

  @seed
  Scenario: An assistant browses the songbook
    Given MCP is enabled and a client connects without a token
    And a public song printed in a songbook
    When the client lists categories, songbooks and artists, opens the book and reads the song as a resource
    Then each answer holds that song or what it belongs to
