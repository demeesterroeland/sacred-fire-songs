# Version: 1.0 | Date: Dec 6, 2026
# Changelog
# 1.0 | Dec 6, 2026 | Story 6.2.35 (#779): reviewer roles (gatekeeper and admin) get a Link suggestions entry in the Sidebar.
@story-6.2.35
Feature: Reviewers see Link suggestions in the Sidebar
  As a Gatekeeper or Admin
  I want a direct link to Link suggestions in the main navigation sidebar
  So that I can reach the review queue in one click alongside or without Admin Users

  @unit
  Scenario: Sidebar wires the reviewer Link suggestions entry with semantic tokens
    Given the Sidebar navigation source
    Then Sidebar checks isSuggestionReviewer before showing the Link suggestions link
    And Sidebar links to "/suggestions" with userMenu.linkSuggestions and zero palette classes
