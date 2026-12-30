# Version: 1.0 | Date: Dec 7, 2026
# Changelog
# 1.0 | Dec 7, 2026 | Story 4.6.11 (#849): making a recording private takes effect immediately.
#
# Layering:
#   @unit – testing/bdd/steps/recording/private-takes-immediately.steps.ts over lib/player/takePlayback.ts
#           and lib/player/refreshOnReturn.ts; the audio provider, the lists and the profile page are
#           covered by Vitest in testing/unit/tests/.
#   @seed – the storage read policy against the local Supabase database.
#   @e2e  – testing/e2e/tests/recording/guest-takes.spec.ts (guest, 390 px, real storage).
@story-4.6.11
Feature: Making a recording private takes effect immediately
  As a recording owner
  I want a recording I make private to stop playing for others right away
  So that "private" means private

  @unit
  Scenario: Guest presses play after the recording became private
    Given a guest has a song page open with a public recording
    And the owner makes that recording private
    When the guest presses play
    Then the recording does not play
    And it disappears from the list with a message that it is no longer available

  @e2e
  @scenario:4.6.11-guest-play-after-private
  Scenario: A guest's open page refuses a take that became private
    Given a guest has the Listen tab open with a public recording
    When the owner makes that recording private and the guest presses play
    Then the row leaves the list and a message says it is no longer available

  @unit
  Scenario: Guest returns to the tab
    Given a guest has a song page open with a public recording
    And the owner makes that recording private
    When the guest returns to the tab
    Then the recording is no longer in the list

  @unit
  Scenario: Public recording keeps playing
    Given a recording is still public
    When a guest plays, pauses and seeks
    Then playback works as before

  @seed
  Scenario: Storage refuses a take that became private
    Given a public take with its audio file in storage
    And a guest may read that audio file
    When the owner makes the take private in the database
    Then the guest may no longer read the audio file
    And the owner may still read it

  @seed
  Scenario: Storage refuses a take whose share was withdrawn
    Given a private take with its audio file in storage, shared with a member
    And that member may read the audio file
    When the owner withdraws the share
    Then that member may no longer read the audio file
