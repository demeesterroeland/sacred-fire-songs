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

  @seed
  Scenario: Publishing a recording the singer already knows gives no second message
    Given Carla is a member
    And the owner makes Carla the singer of a private recording and lets Carla listen
    When the owner makes the recording public
    Then Carla has one message, that the recording was shared
