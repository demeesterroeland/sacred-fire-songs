# Version: 1.0 | Date: Dec 8, 2026
# Changelog
# 1.0 | Dec 8, 2026 | Story 7.1.14 (#753): the audio file of a recording stays in its owner's folder.
#
# Layering:
#   @seed – the rule on public.user_recordings against the local Supabase database; the same rule in pgTAP
#           in supabase/tests/database/recordings.test.sql.
#   The order of deleting (recording first, then its own file) is covered by Vitest in
#   testing/unit/tests/lib/actions/deleteUserRecording.test.ts.
@story-7.1.14
Feature: The audio file of a recording belongs to its owner
  As a singer
  I want every recording tied to a file in my own folder
  So that nobody can point a recording at my audio

  @seed
  Scenario: A recording in the owner's own folder is accepted
    When a member registers a recording with a file in their own folder
    Then the recording is stored

  @seed
  Scenario Outline: A recording cannot point outside the owner's folder
    When a member registers a recording with a file <place>
    Then the database refuses the file location

    Examples:
      | place                                         |
      | in another member's folder                    |
      | outside any folder                            |
      | that leaves their own folder through ".."     |
      | that hides ".." as "%2e%2e"                   |
      | that hides ".." behind a backslash            |
      | that hides ".." with a tab                    |

  @seed
  Scenario: An existing recording cannot be moved to someone else's file
    Given a member registers a recording with a file in their own folder
    When the member points that recording at a file in another member's folder
    Then the database refuses the file location

  @seed
  Scenario: Deleting a recording gives its own file location to its owner only
    Given a member registers a recording with a file in their own folder
    When another member deletes that recording
    Then no file location comes back and the recording is still there
    When the owner deletes that recording
    Then the file location of that recording comes back and the recording is gone
