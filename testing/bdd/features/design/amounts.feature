# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: Amounts are written the same way everywhere
  As someone browsing
  I want every amount between parentheses
  So that I read it as a count

  @unit
  Scenario: Amounts are written between parentheses
    Given a category "Air" that holds 3 songs
    Then its amount reads "(3)"
