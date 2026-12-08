# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: Messages reach people in their own language
  As someone who does not read English
  I want feedback and errors translated
  So that I never see a server message

  @unit
  Scenario: Feedback the hooks give is translated in all 8 languages
    Then every language has the keys for the favourite toasts, the delete error, the rename toast and the settings intro

  @unit
  Scenario: Failures reach the person in their language, never as sent by the server
    Given a server answer "Playlist not found" and a raw database message
    Then the first is shown as its translated message and the second as the generic message

  @unit
  Scenario: Errors from sign-in and the database are shown by their code
    Given the authentication service answers "invalid_credentials"
    Then the person reads the translated sentence for wrong credentials
    And the raw service message is never shown

  @unit @e2e
  @scenario:validation-2-auth-pages-show-translated-messages
  Scenario: Auth pages show translated messages by code
    Given an address with a message parameter that is not a known code
    Then the page shows the default text and not the parameter
    When the message parameter is "login_required"
    Then the page shows the translated sentence
