# Version: 1.0 | Date: Dec 8, 2026
# Changelog
# 1.0 | Dec 8, 2026 | Story 3.6.14 (#912): delete a user account, by an admin or by the member.
#
# Living Gherkin specification. @seed: the real database functions, as the real database roles, rolled back after
# every scenario. The server side (Auth ban, files, daily run) is in testing/unit/tests/lib/admin/.
# Privileges: supabase/tests/database/account_deletion.test.sql.
#
# Run: npm run test:bdd:seed
@story-3.6.14
Feature: Delete a user account
  As a Member or an Admin
  I want an account to be deleted after a period in which it can be undone
  So that somebody's personal data goes away without losing the songs of the community

  Rule: A request blocks the account at once

    @seed
    Scenario: A member asks to delete their own account
      When the member asks to delete their own account
      Then the account of the member is blocked
      And it will be deleted in 14 days

    @seed
    Scenario: An admin deletes a member
      When the admin asks to delete the account of the member
      Then the account of the member is blocked
      And it will be deleted in 14 days

    @seed
    Scenario Outline: Who cannot ask for it
      When the <who> asks to delete the account of the member
      Then the request is refused with "not_allowed"
      And the account of the member is not blocked

      Examples:
        | who        |
        | gatekeeper |
        | musician   |

    @seed
    Scenario: The typed address must be the address of the account
      When the admin asks to delete the account of the member but types another address
      Then the request is refused with "confirmation"
      And the account of the member is not blocked

    @seed
    Scenario: The address the member signs in with counts, also when the profile has an older one
      Given the member signs in with "new@sfs.example" while the profile has an older address
      When the member confirms the deletion of their own account with "new@sfs.example"
      Then the account of the member is blocked

    @seed
    Scenario: The last active admin stays
      When the admin asks to delete their own account
      Then the request is refused with "last_admin"

    @seed
    Scenario: Asking twice does not move the date
      Given the admin asked 5 days ago to delete the account of the member
      When the admin asks to delete the account of the member
      Then the request is refused with "already_requested"
      And it will be deleted in 9 days

  Rule: Until the date an admin can undo it

    @seed
    Scenario: An admin undoes the deletion
      Given the member asked 5 days ago to delete the account of the member
      When the admin undoes the deletion of the member
      Then the account of the member is active again
      And no deletion is planned for the member

    @seed
    Scenario: An account that was suspended before stays suspended
      Given the member was suspended for "Spam"
      And the admin asked 5 days ago to delete the account of the member
      When the admin undoes the deletion of the member
      Then the member is suspended for "Spam"
      And no deletion is planned for the member

    @seed
    Scenario: Only an admin can undo it
      Given the admin asked 5 days ago to delete the account of the member
      When the gatekeeper undoes the deletion of the member
      Then the request is refused with "not_allowed"

    # The button in the e-mail: the server has checked the link.
    @seed
    Scenario: A member who asked for it themselves undoes it from the e-mail
      Given the member asked 5 days ago to delete the account of the member
      When the server undoes the deletion of the member
      Then the account of the member is active again
      And no deletion is planned for the member
      And the history says that the member undid it

    @seed
    Scenario: The e-mail cannot undo what an admin asked for
      Given the admin asked 5 days ago to delete the account of the member
      When the server undoes the deletion of the member
      Then the request is refused with "not_allowed"

    @seed
    Scenario: No undo once the files are being removed
      Given the admin asked 14 days ago to delete the account of the member
      And the server has started to delete the member
      When the admin undoes the deletion of the member
      Then the request is refused with "started"

    @seed
    Scenario: Reactivating is not a way around the undo
      Given the admin asked 5 days ago to delete the account of the member
      When the admin reactivates the member instead
      Then the request is refused with "deletion_pending"

  Rule: After the date the account is deleted for good

    @seed
    Scenario: Nothing is deleted before the date
      Given the admin asked 13 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the account of the member still exists

    @seed
    Scenario: The account is gone and can be made again
      Given the admin asked 14 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the account of the member no longer exists
      And a new account can use the same address

    @seed
    Scenario: Songs and versions stay, without the person
      Given the member added a song with a version
      And the member asked 14 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the song and its version still exist without a contributor
      And the admin can still change the song

    @seed
    Scenario Outline: Public playlists go to an admin, private ones are deleted
      Given the gatekeeper is an admin with a newer account than the admin
      And the member has a public playlist "Evening" and a private playlist "Mine"
      And the <who> asked 14 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the playlist "Evening" belongs to the <new owner>
      And the playlist "Mine" no longer exists

      Examples:
        | who        | new owner  |
        | gatekeeper | gatekeeper |
        | admin      | admin      |
        | member     | admin      |

    @seed
    Scenario: An admin who is no longer active does not get the playlists
      Given the gatekeeper is an admin with a newer account than the admin
      And the member has a public playlist "Evening" and a private playlist "Mine"
      And the gatekeeper asked 14 days ago to delete the account of the member
      And the gatekeeper is no admin any more
      When the server deletes the accounts that are due
      Then the playlist "Evening" belongs to the admin

    @seed
    Scenario: The Favorites of the member do not become Favorites of the admin
      Given the member has a public playlist "My Favorites" and a private playlist "Mine"
      And the admin asked 14 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the member's playlist "My Favorites" no longer exists

    @seed
    Scenario: Recordings the person uploaded are deleted
      Given the member uploaded a public recording
      And the admin asked 14 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the recording no longer exists

    @seed
    Scenario Outline: Somebody else's recording loses the singer and becomes private
      Given the musician has a public recording with the member as singer <how>
      And the admin asked 14 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the recording of the musician is private and names no singer

      Examples:
        | how                     |
        | through their account   |
        | through their address   |

    @seed
    Scenario Outline: The audit log only says that an account was deleted
      Given the audit log has the address of the member in an older entry
      And the <who> asked 14 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the last audit entry says that an account was deleted by <by>
      And no audit entry has the name, the address or the id of the member

      Examples:
        | who    | by         |
        | admin  | the admin  |
        | member | the member |

    @seed
    Scenario: Messages to others no longer name the person
      Given the musician has messages from the member
      And the admin asked 14 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the musician keeps the decision about their suggestion without a name
      And the musician no longer has the message that the member joined

    @seed
    Scenario: The sign-in log forgets the person
      Given the sign-in log has entries of the member and of the musician
      And the admin asked 14 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the sign-in log only has the entry of the musician

    @seed
    Scenario: Both addresses of the person are forgotten when they differ
      Given the member signs in with "new@sfs.example" while the profile has an older address
      And the musician has a public recording with "new@sfs.example" as the address of the singer
      And the sign-in log has a failed sign-in of "new@sfs.example"
      And the admin asked 14 days ago to delete the account of the member
      When the server deletes the accounts that are due
      Then the recording of the musician is private and names no singer
      And the sign-in log does not have "new@sfs.example"
