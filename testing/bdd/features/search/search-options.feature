# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: Search options show categories clearly
  As someone narrowing down the song list
  I want category names, one accent and readable labels
  So that I can choose a filter in any language

  @unit
  Scenario: A selected category shows its name, never its slug
    Given the category "spiritual-concepts" named "Spiritual Concepts"
    Then its chip reads "Spiritual Concepts"
    And a category that is not known yet reads "Medicine and healing" for "medicine-and-healing"

  @e2e
  @scenario:validation-1-search-options-use-accent
  Scenario: Search options use the one accent
    Given the song list filtered on a category
    When I open the search options
    Then "Show results" is the accent and the selected category chip is neutral with a check

  @e2e
  @scenario:validation-1-tag-counts-open-tag-browser
  Scenario: Tag counts in the open tag browser meet AA contrast
    Given the open tag browser in light and dark
    Then axe finds no colour contrast violation

  @e2e
  @scenario:validation-1-search-options-show-full-labels
  Scenario: Search options show full labels on a phone in every language
    Given a member on a 390 px phone
    When I open Search options in each of the eight languages
    Then no label is cut off
