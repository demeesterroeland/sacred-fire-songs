# Sacred Fire Songs – Song flags follow the versions
# Version: 1.0 | Date: Dec 6, 2026
#
# Living Gherkin description of Story 7.1.1 (D1.1, #551): compositions.has_chords and
# has_melody mean "any version has chords / a melody source". The database derives them
# with a trigger on song_versions, so no client write is needed and seeds, imports and two
# people editing two versions at once cannot leave them wrong.
#   @seed – Cucumber steps in testing/bdd/steps/songs/song-flags.steps.ts running as the
#           real database roles (authenticated with auth.uid()) or as the database owner
#           (an import) against the local Supabase database (DATABASE_URL). Writes run in a
#           rolled-back transaction, except the @concurrent scenarios: they need two connections
#           and committed fixtures, and delete their song afterwards.
#
# Run: npm run test:bdd:seed
#
# Changelog
#   1.0 – Dec 6, 2026 – Initial catalogue (Story 7.1.1).

@songFlags
Feature: Song flags follow the versions

  Background:
    Given a second plain member account

  @seed
  Scenario: Flags follow the versions
    Given a song of the member with a chords version and a lyrics-only version
    When the member saves the lyrics-only version
    Then the song's chords flag is on
    And the song's melody flag is off

  @seed
  Scenario: Removing the last chords version clears the flag
    Given a song of the member with a chords version and a lyrics-only version
    And the song's chords flag is on
    When the member deletes the chords version
    Then the song's chords flag is off

  @seed
  Scenario: Imports get correct flags
    Given a song inserted directly in the database without versions
    When a version with chords and a melody notation is inserted directly in the database
    Then the song's chords flag is on
    And the song's melody flag is on

  @seed
  Scenario: A contributor who does not own the song still updates its flags
    Given a public song of the member with a lyrics-only version by the other member
    When the other member adds a YouTube link to their version
    Then the song's melody flag is on

  @seed
  Scenario: A version moved to another song updates both songs
    Given a song of the member with a chords version and a lyrics-only version
    And a second song of the member with a lyrics-only version
    When the chords version is moved to the second song directly in the database
    Then the song's chords flag is off
    And the second song's chords flag is on

  # Two transactions on two versions of one song (review B1 of PR #792): the second write
  # starts before the first commits, and commits after it.
  @seed @concurrent
  Scenario: Removing the last chords while another version gets chords at the same time
    Given a committed song with a chords version and a lyrics-only version
    When at the same time one person removes the chords from the chords version and another adds chords to the lyrics-only version
    Then the committed song's chords flag is on

  @seed @concurrent
  Scenario: Deleting both chords versions at the same time clears the flag
    Given a committed song with two chords versions
    When at the same time two people each delete one of the versions
    Then the committed song's chords flag is off

  @seed @concurrent
  Scenario: Removing the chords from both versions at the same time clears the flag
    Given a committed song with two chords versions
    When at the same time two people each remove the chords from one of the versions
    Then the committed song's chords flag is off
