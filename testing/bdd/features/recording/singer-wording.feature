# Version: 1.0 | Date: Dec 7, 2026
# Changelog
# 1.0 | Dec 7, 2026 | Story 4.6.9 (#846): plain wording for the singer of a recording.
@story-4.6.9
Feature: Plain wording for the singer of a recording
  As a recording owner
  I want plain words when I say who sings on a recording
  So that I understand it without technical terms

  @unit
  Scenario: Owner sets the singer
    When the owner opens the singer dialog of a recording
    Then the title is "Who is singing?" and the button is "Save singer"

  @unit
  Scenario: Singer without an account
    Given the owner typed only a name for the singer
    Then the recording shows "Singer has no account" and that name

  @unit
  Scenario: No technical wording left
    Then no text a user can see contains the word "attribution"

  @unit
  Scenario: A linked singer is never said to have no account
    Given a recording linked to a singer whose profile could not be read
    Then the recording shows no singer status
