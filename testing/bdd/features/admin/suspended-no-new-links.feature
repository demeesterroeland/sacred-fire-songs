# Version: 1.0 | Date: Dec 7, 2026
# Changelog
# 1.0 | Dec 7, 2026 | Story 3.6.12 (#847): no new singer links or shares for a suspended account.
#
# Living Gherkin specification. @seed: the real database (search function, guards on recordings and
# shares, the linking and invitation functions), rolled back after every scenario. @unit: the
# reactivation (lib/admin/userSuspension.ts) with in-memory doubles.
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

  @seed
  Scenario: Direct request to set a suspended singer is refused
    Given "Tester" is a member
    And "Tester" is suspended
    When a member sends a request that sets "Tester" as singer
    Then the database refuses it

  @seed
  Scenario: Existing singer link stays
    Given "Tester" is a member
    And a recording already has "Tester" as singer
    When "Tester" is suspended
    Then the recording still shows "Tester" as singer
    And the owner can still rename the recording
    And saving "Tester" as singer of that recording again still works
    And writing the whole recording again with the same singer still works
    And the owner can still remove the singer

  @seed
  Scenario: Reactivated account
    Given "Tester" is a member
    And "Tester" was suspended and is reactivated
    Then "Tester" can be added as singer again

  @seed
  Scenario: Direct request to share with a suspended account is refused
    Given "Tester" is a member
    And "Tester" is suspended
    When a member sends a request that shares a recording with "Tester"
    Then the database refuses it

  @seed
  Scenario: Existing share stays
    Given "Tester" is a member
    And a recording is already shared with "Tester"
    When "Tester" is suspended
    Then the recording is still shared with "Tester"
    And sharing it with "Tester" again changes nothing

  @seed
  Scenario: Reactivated account can receive a share again
    Given "Tester" is a member
    And "Tester" was suspended and is reactivated
    Then a recording can be shared with "Tester" again

  @seed
  Scenario: Linking the credited address of a suspended account does nothing
    Given "Tester" is a member
    And a recording credits Tester's e-mail address
    And "Tester" is suspended
    When the server links the recordings that credit Tester's address
    Then nothing is linked and nothing fails

  @seed
  Scenario Outline: Crediting the address of a suspended member looks like any other address
    Given "Tester" is a member
    And Tester's address is <confirmed>
    And "Tester" is suspended
    When a member credits Tester's address and, on another recording, an address nobody uses
    Then no invitation is to be sent to Tester's address
    And Tester's recording is not linked
    And the owner sees both recordings in the same way

    Examples:
      | confirmed     |
      | confirmed     |
      | not confirmed |

  @seed
  Scenario: Without a mail server the two addresses also look the same
    Given "Tester" is a member
    And "Tester" is suspended
    When a member credits both addresses while no mail can be sent
    Then no invitation is to be sent to Tester's address
    And the owner sees both recordings in the same way

  @unit
  Scenario: Recordings that credit the address are linked at reactivation
    Given a suspended account that recordings credit by e-mail address
    When an admin reactivates that account
    Then the recordings that credit the address are linked to it
