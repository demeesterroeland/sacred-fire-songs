# Version: 1.0 | Date: Dec 7, 2026
# Changelog
# 1.0 | Dec 7, 2026 | Story 3.6.12 (#847): no new singer links or shares for a suspended account.
#
# Living Gherkin specification, all scenarios @seed: the real database (search function, guards on
# recordings and shares, the linking and invitation functions). Every scenario is rolled back.
# Privileges and further paths: supabase/tests/database/suspended_singer_links.test.sql.
#
# Run: npm run test:bdd:seed
@story-3.6.12
Feature: No new links to suspended accounts
  As an Admin
  I want nobody to add a suspended account as singer or share recordings with it
  So that no new content is tied to someone who cannot see it or object to it

  @seed
  Scenario: Suspended account is not offered
    Given "Tester" is a member
    And "Tester" is suspended
    When a member searches for "Tester" in the singer or the share dialog
    Then "Tester" is not in the results
