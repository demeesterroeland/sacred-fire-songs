# Version: 1.0 | Date: Dec 9, 2026
# Changelog
# 1.0 | Dec 9, 2026 | Story 7.1.14 (#753): finding and removing audio files that no recording uses.
#
# Layering:
#   @seed – which files count as left behind, against the local Supabase database. The privileges of the function are
#           in supabase/tests/database/recording_cleanup.test.sql.
#   The run itself (report only, the limit, removing) and the endpoint are covered by Vitest in
#   testing/unit/tests/lib/recorder/recordingCleanup.test.ts and testing/unit/tests/app/api/recordingCleanupRoute.test.ts.
@story-7.1.14
Feature: No audio is left behind after deletion
  As a singer
  I want the audio file of a deleted recording to disappear
  So that nothing I deleted stays on the server

  @seed
  Scenario: The files of a deleted song are found
    Given a song with two recordings and their audio files from last week
    Then the clean-up finds none of these files
    When that song is deleted
    Then the clean-up finds both files

  @seed
  Scenario: A file that was just uploaded is left alone
    Given an audio file without a recording, uploaded an hour ago
    Then the clean-up does not find that file

  @seed
  Scenario: Profile pictures are never touched
    Given a profile picture from last week
    Then the clean-up does not find that file

  @seed
  Scenario: A recording whose audio is missing is counted, not removed
    Given a song with two recordings and their audio files from last week
    When one of the audio files disappears
    Then the clean-up counts one more recording without audio
    And both recordings are still there
