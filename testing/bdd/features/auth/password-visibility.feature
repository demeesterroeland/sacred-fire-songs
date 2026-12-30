# Version: 1.0 | Date: Dec 6, 2026
# Changelog
# 1.0 | Dec 6, 2026 | Story 6.1.42 (#768): show/hide toggle on every password field once at least one character has been entered.
@story-6.1.42
Feature: Show and hide password once a character is entered
  As a User entering a password
  I want every password field to offer a show/hide toggle once I start typing
  So that I can double-check what I typed without cluttering empty inputs

  @unit
  Scenario: Every password form uses the shared PasswordInput and semantic tokens
    Given every password form in the app
    Then none uses a raw type="password" input directly
    And the shared PasswordInput uses semantic tokens and translated labels in all 8 locales
