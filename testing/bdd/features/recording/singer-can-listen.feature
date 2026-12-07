# Version: 1.0 | Date: Dec 8, 2026
# Changelog
# 1.0 | Dec 8, 2026 | Story 4.6.12 (#892): the singer can hear the recording they are added to.
#
# Living Gherkin specification. @seed: the real database (triggers, row-level security, the linking function),
# rolled back after every scenario.
# Privileges and failure paths: supabase/tests/database/singer_can_listen.test.sql.
#
# Run: npm run test:bdd:seed
@story-4.6.12
Feature: The singer can hear the recording
  As a singer who was added to a recording
  I want to hear that recording
  So that I know what carries my name

  @seed
  Scenario: An invited singer signs up
    Given the owner lets "carla@example.org" listen to a private recording of a public song
    When Carla creates an account with that address and confirms it
    Then Carla can hear the recording
    And Carla has one message, that the recording was shared
    And another member cannot hear the recording

  @seed
  Scenario: The singer already has an account
    Given Carla is a member
    When the owner makes Carla the singer of a private recording and lets Carla listen
    Then Carla can hear the recording
    And Carla has one message, that the recording was shared

  @seed
  Scenario: The owner does not let the singer listen
    Given the owner credits "carla@example.org" on a private recording without letting them listen
    When Carla creates an account with that address and confirms it
    Then Carla is the singer of the recording
    But Carla cannot hear the recording

  @seed
  Scenario: The song is private
    Given the owner lets "carla@example.org" listen to a recording of a private song
    When Carla creates an account with that address and confirms it
    Then Carla is the singer of the recording
    But Carla cannot hear the recording
    And the recording no longer says that the singer can listen

  @seed
  Scenario: A public recording gives one message, and the singer keeps access when it becomes private
    Given Carla is a member
    And the owner makes Carla the singer of a public recording and lets Carla listen
    And Carla has one message, that Carla was added as singer
    When the owner makes the recording private
    Then Carla can hear the recording
    And another member cannot hear the recording
    And Carla has one message, that Carla was added as singer

  @seed
  Scenario: Publishing a recording the singer already knows gives no second message
    Given Carla is a member
    And the owner makes Carla the singer of a private recording and lets Carla listen
    When the owner makes the recording public
    Then Carla has one message, that the recording was shared

  @seed
  Scenario: Several recordings at once give one message
    Given the owner lets "carla@example.org" listen to 3 private recordings
    When Carla creates an account with that address and confirms it
    Then Carla can hear 3 recordings
    And Carla has one message, about 3 recordings

  # ── The owner can stop it ──

  @seed
  Scenario Outline: The singer loses access
    Given Carla is a member
    And the owner makes Carla the singer of a private recording and lets Carla listen
    When <something ends it>
    Then Carla cannot hear the recording
    And Carla has no message about the recording

    Examples:
      | something ends it                         |
      | the owner no longer lets the singer listen |
      | the owner removes the singer               |
      | the owner picks another singer             |

  @seed
  Scenario Outline: Ending the share turns the choice off
    Given Carla is a member
    And the owner makes Carla the singer of a private recording and lets Carla listen
    When <somebody> ends the share with Carla
    And the owner renames the recording
    Then Carla cannot hear the recording
    And the recording no longer says that the singer can listen
    But Carla is the singer of the recording

    Examples:
      | somebody  |
      | the owner |
      | Carla     |

  @seed
  Scenario: A share made by hand stays when the singer is removed
    Given Carla is a member
    And the owner shared a private recording with Carla by hand and made Carla its singer
    When the owner removes the singer
    Then Carla can hear the recording

  @seed
  Scenario: An account that is removed again leaves the invitation as it was
    Given the owner lets "carla@example.org" listen to a private recording of a public song
    And Carla creates an account with that address and confirms it
    When the credit is given back and Carla creates a new account
    Then Carla can hear the recording

  @seed
  Scenario: A singer who deletes the account
    Given Carla is a member
    And the owner makes Carla the singer of a private recording and lets Carla listen
    When Carla deletes the account
    Then the recording has no singer profile and no shares

  @seed
  Scenario: A suspended singer does not stop the owner from making the recording private
    Given Carla is a member
    And the owner makes Carla the singer of a public recording and lets Carla listen
    And the account of Carla is suspended
    When the owner makes the recording private
    Then the recording is private and not shared

  @seed
  Scenario: A recording of a song that became private is not shared later
    Given Carla is a member
    And the owner makes Carla the singer of a public recording and lets Carla listen
    And the account of Carla is suspended
    And the owner makes the recording private
    And the owner makes the song private
    And the account of Carla is active again
    When the owner renames the recording
    Then the recording is private and not shared

  # ── No invitation for a recording the singer could not hear ──

  @seed
  Scenario Outline: Who is invited
    Given the owner credits "carla@example.org" on <a recording>
    When the app decides about inviting Carla
    Then the decision is "<decision>"

    Examples:
      | a recording                                       | decision |
      | a private recording without letting them listen   | private  |
      | a recording of a private song                     | private  |
      | a published recording without letting them listen | reserved |
      | a private recording and lets them listen          | reserved |

  @seed
  Scenario: A member's address gets the same answer as an unknown one
    Given Carla is a member
    And the owner credits "carla@example.org" on a private recording without letting them listen
    When the app decides about inviting Carla
    Then the decision is "private"
    And Carla is the singer of the recording
    But Carla cannot hear the recording

  @seed
  Scenario: Addresses that are not invited count for the daily limit
    Given the owner credits "carla@example.org" on a private recording without letting them listen
    When the app decides about inviting Carla 6 times
    Then the decision is "limit"

  @seed
  Scenario: Letting the singer listen afterwards sends the invitation
    Given the owner credits "carla@example.org" on a private recording without letting them listen
    And the app decides about inviting Carla
    And the owner lets the singer listen after all
    When the app decides about inviting Carla
    Then the decision is "reserved"
