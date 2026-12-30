# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: Chords follow the versions of a song
  As someone looking for a song with chords
  I want the song flagged when any version has them
  So that the reader offers chords only where they exist

  @unit
  Scenario: A song has chords when any version has them; the reader follows the version shown
    Given a song whose Original has chords and whose Simplified is lyrics only
    Then the song is flagged as having chords
    And the Original offers the Chords switch and transpose
    And the Simplified offers neither

  @e2e
  @scenario:validation-1-showing-lyrics-only-version-hides
  Scenario: Showing the lyrics-only version hides the Chords switch, the song is still found by the chords filter
    Given a public song whose Original has chords and whose Simplified is lyrics only
    When I show the Simplified version
    Then there is no Chords switch
    And the Chords filter on the song list still finds the song

  # Vitest, in an in-memory Postgres (PGlite), also in CI: testing/unit/tests/lib/songs/flagsMigration.test.ts
  @component
  Scenario: The SQL chord rule agrees with the TypeScript rule
    Given a corpus of texts with labels, chords, a leading byte order mark and U+0085
    Then the migration's helper and hasChords() answer the same for every text
