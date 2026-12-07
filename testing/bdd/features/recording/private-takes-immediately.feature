# Version: 1.0 | Date: Dec 7, 2026
# Changelog
# 1.0 | Dec 7, 2026 | Story 4.6.11 (#849): making a recording private takes effect immediately.
#
# Layering:
#   @unit – testing/bdd/steps/recording/private-takes-immediately.steps.ts over lib/player/takePlayback.ts
#           and lib/player/refreshOnReturn.ts; the audio provider, the lists and the profile page are
#           covered by Vitest in testing/unit/tests/.
#   @seed – the storage read policy against the local Supabase database.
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

  @unit
  Scenario: Public recording keeps playing
    Given a recording is still public
    When a guest plays, pauses and seeks
    Then playback works as before
