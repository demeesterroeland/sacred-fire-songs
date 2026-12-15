# Version: 1.0 | Date: Dec 15, 2026
# Changelog
# 1.0 | Dec 15, 2026 | Issue #950: list and navigation links no longer prefetch.
@issue-950
Feature: Pages do not fetch other pages in advance
  As a visitor
  I want a page to fetch only what I open
  So that browsing does not send so many requests that the server blocks me

  # Covered by testing/e2e/tests/navigation/prefetch.spec.ts; the rule that every link goes through AppLink by
  # testing/unit/tests/lib/navigation/appLinkOnly.test.ts.

  @e2e
  @scenario:navigation-song-list-no-prefetch
  Scenario: Looking at the song list
    Given I open the songs list
    When the page has finished loading
    Then no other page has been fetched in advance

  @e2e
  @scenario:navigation-songbook-no-prefetch
  Scenario: Looking at a songbook
    Given I open a songbook
    When the page has finished loading
    Then no other page has been fetched in advance
