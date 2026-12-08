# From the UX v2 validation rounds (Part of #375, PR #474 and #477).
Feature: One main landmark on every page
  As someone using a screen reader
  I want one main landmark
  So that I can jump to the content

  @e2e
  @scenario:validation-2-main-landmark-per-page
  Scenario: One main landmark per page
    Given any page
    Then it has exactly one main landmark
