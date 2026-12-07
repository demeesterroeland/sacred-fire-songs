# Version: 1.1 | Date: Dec 7, 2026
# Changelog
# 1.1 | Dec 7, 2026 | Story 4.6.9 (#846): "Singer not linked" is now "Singer has no account".
# 1.0 | Dec 6, 2026 | Story 3.6.8 (#675): recordings that credit a singer by e-mail are linked to the profile once that address is confirmed.
#
# Living Gherkin specification, all scenarios @seed: the real database (trigger on auth.users, the
# linking function, constraints and row-level security). Every scenario runs in a rolled-back transaction.
# More checks (grants, search_path, failures): supabase/tests/database/link_credited_recordings.test.sql.
#
# Run: npm run test:bdd:seed
@story-3.6.8
Feature: Link credited recordings at sign-up
  As a singer who was credited on recordings by e-mail
  I want those recordings linked to my new account when I sign up with that address
  So that I appear as the singer without the owner doing it by hand

  @seed
  Scenario: Credited singer confirms their account
    Given Bart credited "Ana" with the e-mail "Ana@Example.org" on 2 recordings
    When Ana signs up with "ana@example.org" and confirms her e-mail
    Then both recordings show Ana's profile as the singer
    And the stored singer e-mail is removed from those recordings
    And the credited name "Ana" is kept on those recordings
    And Bart gets one notification that Ana joined and is linked
    And that notification contains no e-mail address

  @seed
  Scenario: Unconfirmed sign-up links nothing
    Given a recording credits "ana@example.org"
    When someone signs up with "ana@example.org" but does not confirm
    Then the recording is not linked

  @seed
  Scenario: Recording already linked to a profile
    Given a recording already has a singer profile
    And it also stores "ana@example.org"
    When Ana confirms her account
    Then the existing singer profile is kept
    And the stored singer e-mail stays on that recording

  @seed
  Scenario: Take status after linking
    Given a recording credits "Ana" with the e-mail "ana@example.org" and shows "Pending invite" to its owner
    When the recording is linked to Ana's profile
    Then the owner no longer sees "Pending invite" or "Singer has no account" on that take

  @seed
  Scenario: Spaces and capitals in the stored address do not prevent the match
    Given Bart credited "Ana" with the e-mail "  ANA@example.ORG " on 2 recordings
    When Ana signs up with "Ana@Example.org" and confirms her e-mail
    Then both recordings show Ana's profile as the singer

  @seed
  Scenario: A singer invited by e-mail is linked when the invite is accepted
    Given Bart credited "Ana" with the e-mail "ana@example.org" on 2 recordings
    When Ana is invited with "ana@example.org" and accepts the invite
    Then both recordings show Ana's profile as the singer

  @seed
  Scenario: An account that is created already confirmed is linked too
    Given Bart credited "Ana" with the e-mail "ana@example.org" on 2 recordings
    When an account for "ana@example.org" is created already confirmed
    Then both recordings show Ana's profile as the singer

  @seed
  Scenario: Linking does not publish, unpublish or give consent
    Given Bart credited "Ana" with the e-mail "ana@example.org" on a private take and on a public take with consent
    When Ana signs up with "ana@example.org" and confirms her e-mail
    Then both takes keep their visibility and consent as they were

  @seed
  Scenario: Every owner is told once per singer
    Given Bart credited "Ana" with the e-mail "ana@example.org" on 2 recordings
    And the gatekeeper credited "Ana B" with the e-mail "ana@example.org" on 1 recording
    When Ana signs up with "ana@example.org" and confirms her e-mail
    Then Bart gets one notification that Ana joined and is linked
    And the gatekeeper gets one notification that Ana joined and is linked
    And nobody else is notified

  @seed
  Scenario: A singer name that is an e-mail address is not copied into the notification
    Given Bart credited "ana@example.org" with the e-mail "ana@example.org" on 1 recording
    When Ana signs up with "ana@example.org" and confirms her e-mail
    Then the notification to Bart names no singer
    And that notification contains no e-mail address

  @seed
  Scenario: A profile name that is an e-mail address is not copied into the notification
    Given Bart credited a singer without a name with the e-mail "ana@example.org" on 1 recording
    And the new account's profile name is "ana@example.org"
    When Ana signs up with "ana@example.org" and confirms her e-mail
    Then the notification to Bart names no singer
    And that notification contains no e-mail address
