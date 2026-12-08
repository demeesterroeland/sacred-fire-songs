# Sacred Fire Songs – Admin sees the singers that members invited (Story 3.6.13, issue #887)
# Version: 1.0 | Date: Dec 7, 2026
#
# Layering:
#   @seed – steps in testing/bdd/steps/admin/admin-singer-invitations.steps.ts call the two database functions
#           as the role in the scenario (rolled-back transaction).
# The page, its filters and "Show address" are covered by testing/unit/tests/components/admin/singerInvitationsList.test.tsx,
# the grants, paging and edge cases of the functions by supabase/tests/database/admin_singer_invitations.test.sql.

@adminSingerInvitations
Feature: Admin sees the singers that members invited
  As an Admin, I want to see which singers members have invited and what came of it,
  so that I notice mail problems and a member who invites too many people.

  @seed
  Scenario: The list shows who invited, for which song, and hides most of the address
    Given a member invited "singer@example.org" for a song
    When an admin asks for the singer invitations
    Then the list shows that member, the song and the result "sent"
    And the address is shown as "si…@example.org"
    And the full address is nowhere in the list

  @seed
  Scenario: The singer joined since
    Given a member invited "singer@example.org" for a song
    And "singer@example.org" signed up and confirmed the address afterwards
    When an admin asks for the singer invitations
    Then the invitation says that the singer joined

  @seed
  Scenario Outline: Filter by result
    Given the invitations of a member ended as "sent, failed, skipped, reserved, suppressed, linked, private"
    When an admin asks for the singer invitations with the filter "<filter>"
    Then the list only has the results "<results>"

    Examples:
      | filter  | results                                      |
      | all     | failed, reserved, sent, skipped, suppressed  |
      | sent    | sent                                         |
      | failed  | failed, reserved, skipped                    |
      | blocked | suppressed                                   |

  @seed
  Scenario Outline: Nobody else gets the list
    Given a member invited "singer@example.org" for a song
    When <who> asks for the singer invitations
    Then the request for singer invitations is refused

    Examples:
      | who                                   |
      | a guest                               |
      | a member                              |
      | a gatekeeper                          |
      | a suspended admin                     |
      | an admin with a personal access token |

  @seed
  Scenario: Showing a full address is recorded in the history of the member who invited
    Given a member invited "singer@example.org" for a song
    When an admin asks for the full address of that invitation
    Then the admin gets "singer@example.org"
    And the history of the member who invited says that this admin looked at the address
    And the history does not contain the address

  @seed
  Scenario Outline: Nobody else gets a full address
    Given a member invited "singer@example.org" for a song
    When <who> asks for the full address of that invitation
    Then the request for singer invitations is refused
    And nothing is added to the history

    Examples:
      | who                                   |
      | a guest                               |
      | a member                              |
      | a gatekeeper                          |
      | a suspended admin                     |
      | an admin with a personal access token |
