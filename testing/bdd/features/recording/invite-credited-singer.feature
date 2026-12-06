# Version: 1.0 | Date: Dec 6, 2026
# Changelog
# 1.0 | Dec 6, 2026 | Story 3.6.7 (#674): a credited singer without an account gets one invitation e-mail.
#
# Living Gherkin specification. @seed scenarios run against the real database (the functions, the private
# record of invitations, row-level security); every one but the concurrent ones runs in a rolled-back transaction.
# The concurrent scenarios commit their own fixtures on several connections and remove them afterwards.
# More checks (grants, search_path, edge cases): supabase/tests/database/invite_credited_singer.test.sql.
#
# Run: npm run test:bdd:seed
@story-3.6.7
Feature: Invite a credited singer by e-mail
  As a recording owner
  I want the singer I credit with an e-mail address to get an invitation to join
  So that they can sign up and be linked to the recording

  @seed @concurrent
  Scenario: A second owner crediting an address while the first is still being invited waits and sends nothing
    Given 2 owners each credit "same@sfs.example" on a take
    When the first save is still being processed and the second arrives
    Then the second save waits for the first
    And exactly one invitation is sent for "same@sfs.example"
    And the other save is kept without an invitation

  @seed @concurrent
  Scenario: The sixth save of an owner whose first five are still being processed is refused
    Given an owner credits 6 different addresses on 6 takes
    When the first 5 saves are still being processed and the sixth arrives
    Then the sixth save waits for them
    And exactly 5 of them lead to an invitation or a lookup
    And the other saves are kept without any lookup

  @seed @concurrent
  Scenario: Ten owners credit the same address at the same moment
    Given 10 owners each credit "same@sfs.example" on a take
    When all of them save at the same moment
    Then exactly one invitation is sent for "same@sfs.example"
    And the other 9 saves are kept without an invitation

  @seed @concurrent
  Scenario: One owner saves many addresses at the same moment
    Given an owner credits 12 different addresses on 12 takes
    When all of them save at the same moment
    Then exactly 5 of them lead to an invitation or a lookup
    And the other saves are kept without any lookup
