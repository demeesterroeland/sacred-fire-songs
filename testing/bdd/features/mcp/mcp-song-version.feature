# Sacred Fire Songs – MCP: lyrics and chords of a song version (Story 8.1.6, issue #712)
# Version: 1.0 | Date: Dec 8, 2026
#
# Living Gherkin description of what an AI client gets of a song (Epic 8.1 #681). Layering:
#   @unit – Cucumber steps in testing/bdd/steps/mcp/mcp-song-version.steps.ts over lib/mcp/handler.ts with an
#           in-memory song; details in Vitest: testing/unit/tests/lib/mcp/getSongVersion.test.ts,
#           songVersionResource.test.ts and explainSong.test.ts.
#   @seed – the MCP SDK client against the real route handler and the local Supabase API: real token, real
#           row-level security.
#
# Run: npm run test:bdd:unit, npm run test:bdd:seed
#
# Changelog
#   1.0 – Dec 8, 2026 – Initial catalogue for the Story 8.1.6 acceptance criteria.

@mcp @story-8.1.6
Feature: An AI client fetches lyrics and chords
  As a Musician, I want my AI assistant to fetch a song's lyrics and chords in the key I play,
  so that I can prepare without copying from the screen.

  @unit
  Scenario: Transposed chords
    Given a public song in G with chords G C D
    When a client calls "get_song_version" with transpose to "A"
    Then the chords are A D E

  @unit
  Scenario: Lyrics only
    Given a public song in G with chords G C D
    When a client calls "get_song_version" with format "lyrics-only"
    Then the result contains no chords or ChordPro directives

  @unit
  Scenario: Shapes for a capo
    Given a public song in G with chords G C D
    When a client calls "get_song_version" with transpose to "A" and a capo on fret 2
    Then the chords are G C D

  @seed
  Scenario: Private versions stay private
    Given MCP is enabled and "member@sfs.example" connects a client with the scopes "songs:read"
    When the client asks for a version of a private song of another member
    Then the answer is "not found: song"
    And the resource of that version is "not found: song"

  @seed
  Scenario: Reading over MCP is not a view
    Given MCP is enabled and "member@sfs.example" connects a client with the scopes "songs:read"
    When the client reads a version of a public song as a tool, a resource and a prompt
    Then the recently viewed songs of "member@sfs.example" are unchanged
