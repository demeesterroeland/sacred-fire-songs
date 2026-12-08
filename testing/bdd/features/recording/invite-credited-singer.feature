# Version: 1.1 | Date: Dec 7, 2026
# Changelog
# 1.1 | Dec 7, 2026 | Story 4.6.9 (#846): "Singer not linked" is now "Singer has no account".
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

  # ── The mail and what the owner sees (no database: the rules with fake services) ──

  @unit
  Scenario: Owner credits an unregistered singer with an e-mail address
    Given I own a recording of the song "Wachuma Song" and "singer@example.org" has no account
    When I credit the singer "Ana" with the e-mail "singer@example.org"
    Then "singer@example.org" receives an invitation in the UX v3 layout
    And the invitation names me and the song, not the recording file
    And my attribution is saved

  @unit
  Scenario: The invitation says why it was sent and links to the normal sign-up page
    Given I own a recording of the song "Wachuma Song" and "singer@example.org" has no account
    When I credit the singer "Ana" with the e-mail "singer@example.org"
    Then the invitation says that someone entered the address and that it can be ignored
    And its button leads to the sign-up page and not to a recording
    And the invitation contains no e-mail address

  @unit
  Scenario: Names and titles typed by members cannot turn the invitation into a message of their own
    Given I own a recording of the song "Win a prize at evil.example" and "singer@example.org" has no account
    When I credit the singer "Ana" with the e-mail "singer@example.org"
    Then the invitation does not contain "evil.example"
    And the subject of the invitation is the same for every song

  @unit
  Scenario: Name without an address
    Given I own a recording of the song "Wachuma Song" and "singer@example.org" has no account
    When I credit the singer "Ana" without an e-mail address
    Then no invitation is sent
    And my attribution is saved

  @unit
  Scenario: Address already belongs to a member
    Given I own a recording of the song "Wachuma Song" and "member@example.org" belongs to a member
    When I credit the singer "Ana" with the e-mail "member@example.org"
    Then no invitation e-mail is sent
    And my attribution is saved
    And I am not told anything about an invitation
    And the answer is the same as for an address that has no account

  @unit
  Scenario: Invitation limit
    Given I own a recording of the song "Wachuma Song" and an invitation to "singer@example.org" was sent less than 30 days ago
    When I credit the singer "Ana" with the e-mail "singer@example.org"
    Then no invitation e-mail is sent
    And my attribution is saved
    And I am told that no invitation was sent

  @unit
  Scenario: Daily limit
    Given I own a recording of the song "Wachuma Song" and I have used my 5 invitations of the day
    When I credit the singer "Ana" with the e-mail "singer@example.org"
    Then no invitation e-mail is sent
    And my attribution is saved
    And I am told that no invitation was sent

  @unit
  Scenario: The mail server fails
    Given I own a recording of the song "Wachuma Song" and "singer@example.org" has no account
    And the mail server fails
    When I credit the singer "Ana" with the e-mail "singer@example.org"
    Then my attribution is saved
    And I am told that no invitation was sent
    And the invitation is recorded as failed
    And no log line contains an e-mail address

  @unit
  Scenario: The mail server stops answering, so nobody knows whether the mail went out
    Given I own a recording of the song "Wachuma Song" and "singer@example.org" has no account
    And the mail server stops answering
    When I credit the singer "Ana" with the e-mail "singer@example.org"
    Then my attribution is saved
    And the invitation is not recorded as failed
    And no log line contains an e-mail address

  @unit
  Scenario: No mail server is configured
    Given I own a recording of the song "Wachuma Song" and "singer@example.org" has no account
    And no mail server is configured
    When I credit the singer "Ana" with the e-mail "singer@example.org"
    Then my attribution is saved
    And no invitation is recorded as sent

  @unit
  Scenario: A suspended member cannot invite
    Given I own a recording of the song "Wachuma Song" and "singer@example.org" has no account
    And my account is suspended
    When I credit the singer "Ana" with the e-mail "singer@example.org"
    Then the attribution is refused and nothing is sent

  @unit
  Scenario: A dialog opened before the singer was linked does not undo the link
    Given I own a recording of the song "Wachuma Song" and "singer@example.org" has no account
    And I opened the attribution dialog while the take had no singer profile
    And the take was linked to a singer's profile meanwhile
    When I credit the singer "Ana" with the e-mail "singer@example.org"
    Then the attribution is refused because the singer changed in the meantime
    And the take is still linked to that profile
    And no invitation e-mail is sent

  @unit
  Scenario: Changing or removing a singer on purpose still works
    Given I own a recording of the song "Wachuma Song" and "singer@example.org" has no account
    And I opened the attribution dialog while the take was linked to a singer's profile
    When I remove the singer
    Then my attribution is saved
    And the take has no singer profile any more

  # ── The database ──

  @seed
  Scenario: An invitation that was sent makes the take show "Pending invite"
    Given I own a recording credited to "Ana" with the e-mail "ana@example.org"
    When the invitation for that address is reserved and then sent
    Then my take shows "Pending invite"

  @seed
  Scenario: Until the mail has gone out the take shows "Singer has no account"
    Given I own a recording credited to "Ana" with the e-mail "ana@example.org"
    When the invitation for that address is reserved
    Then my take shows "Singer has no account"

  @seed
  Scenario: Name without an address in the database
    Given I own a recording credited to "Ana" without an e-mail address
    When the app decides about an invitation for that take
    Then no invitation is recorded
    And my take shows "Singer has no account"

  @seed
  Scenario: Address already belongs to a member in the database
    Given "member2@sfs.example" belongs to a confirmed member
    And I own a recording credited to "Ana" with the e-mail "member2@sfs.example"
    When the app decides about an invitation for that take
    Then the recording is linked to that member's profile
    And no invitation is recorded as reserved or sent

  @seed
  Scenario: Invitation limit across owners
    Given another owner was sent an invitation to "ana@example.org" 3 days ago
    And I own a recording credited to "Ana" with the e-mail "ana@example.org"
    When the app decides about an invitation for that take
    Then no invitation is recorded as reserved or sent
    And the recording still credits "Ana"
    And my take shows "Pending invite"

  @seed
  Scenario: A failed send does not block the address, but counts for the day
    Given I own a recording credited to "Ana" with the e-mail "ana@example.org"
    And the invitation for that address is reserved and then failed
    When another owner credits "ana@example.org" and the app decides about an invitation
    Then an invitation is reserved for that other owner
    And the failed attempt counts toward my 5 of the day

  @seed
  Scenario: The sixth invitation of the day is refused without a lookup
    Given I own 6 recordings credited to 6 different addresses and the sixth is a member's address
    When the app decides about all six
    Then the first 5 are handled and the sixth is refused
    And the member of the sixth address is not linked

  @seed
  Scenario: Another owner's invitation is never revealed, the take looks like that of any other address
    Given another owner was sent an invitation to "ana@example.org" 3 days ago
    And I own a recording credited to "Ana" with the e-mail "ana@example.org"
    When the app decides about an invitation for that take
    Then my take shows "Pending invite"
    And I cannot read the record of invitations

  @seed
  Scenario Outline: A value that is not one plain address invites nobody, but the attribution stays
    Given I own a recording credited to "Ana" with the e-mail "<value>"
    When the app decides about an invitation for that take
    Then no invitation is recorded
    And the recording still credits "Ana"

    Examples:
      | value                                                     |
      | <victim@example.org>                                      |
      | victim@example.org,x.y                                    |
      | g:victim@example.org;                                     |
      | (hi)victim@example.org                                    |
      | Your_account_is_locked:visit_evil.com<victim@example.org> |

  @seed
  Scenario Outline: An ordinary address is still invited
    Given I own a recording credited to "Ana" with the e-mail "<value>"
    When the app decides about an invitation for that take
    Then an invitation is reserved for that take

    Examples:
      | value                              |
      | first.last@example.org             |
      | first.last+choir@example.org       |
      | a-b@my-host.sub.example.co.uk      |

  @seed
  Scenario: Crediting a member again after removing the singer links the member again
    Given "member2@sfs.example" belongs to a confirmed member
    And I own a recording credited to "Ana" with the e-mail "member2@sfs.example"
    And the app decided about an invitation for that take
    And I removed the singer and credited "Ana" with the e-mail "member2@sfs.example" again
    When the app decides about an invitation for that take
    Then the recording is linked to that member's profile

  @seed
  Scenario: An invited person who signed up is linked, not shown as pending, when credited again
    Given I own a recording credited to "Ana" with the e-mail "ana@example.org"
    And the invitation for that address is reserved and then sent
    And "ana@example.org" signs up and confirms the address
    And I removed the singer and credited "Ana" with the e-mail "ana@example.org" again
    When the app decides about an invitation for that take
    Then the recording is linked to that member's profile

  @seed
  Scenario: A plus tag does not get round the one invitation per address
    Given another owner was sent an invitation to "ana@example.org" 3 days ago
    And I own a recording credited to "Ana" with the e-mail "ana+choir@example.org"
    When the app decides about an invitation for that take
    Then no invitation is recorded as reserved or sent
    And my take shows "Pending invite"

  @seed
  Scenario: A test server that counts + aliases separately invites each alias once
    Given another owner was sent an invitation to "ana+one@example.org" 3 days ago
    And the server counts + aliases as different addresses
    And I own a recording credited to "Ana" with the e-mail "ana+two@example.org"
    When the app decides about an invitation for that take
    Then an invitation is reserved for that take

  @seed
  Scenario: A test server that counts + aliases separately still invites one exact address only once
    Given another owner was sent an invitation to "ana+one@example.org" 3 days ago
    And the server counts + aliases as different addresses
    And I own a recording credited to "Ana" with the e-mail "Ana+One@example.org"
    When the app decides about an invitation for that take
    Then no invitation is recorded as reserved or sent

  @seed
  Scenario: A send whose outcome is not known blocks the address for 30 days
    Given I own a recording credited to "Ana" with the e-mail "ana@example.org"
    And the invitation for that address is reserved and the outcome is never recorded
    When another owner credits "ana@example.org" and the app decides about an invitation
    Then no invitation is reserved for that other owner
    And my take shows "Singer has no account"

  @seed
  Scenario: Deleting the account of an invited person removes the record about their address
    Given I own a recording credited to "Ana" with the e-mail "ana@example.org"
    And the invitation for that address is reserved and then sent
    And "ana@example.org" signs up and confirms the address
    When that member deletes their account
    Then the record of invitations holds nothing about "ana@example.org"

  @seed
  Scenario: Signing up with the invited address links the recording
    Given I own a recording credited to "Ana" with the e-mail "ana@example.org"
    And the invitation for that address is reserved and then sent
    When "ana@example.org" signs up and confirms the address
    Then the recording shows Ana's profile as the singer

  @seed
  Scenario: Only the owner sees the address
    Given I own a recording credited to "Ana" with the e-mail "ana@example.org"
    And my take is shared with another member
    When that member opens the take
    Then they do not see "ana@example.org"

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
