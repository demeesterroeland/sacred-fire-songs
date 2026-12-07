# Version: 1.0 | Date: Dec 7, 2026
# Changelog
# 1.0 | Dec 7, 2026 | Story 4.6.10 (#848): the singer is told about linked recordings.
#
# Living Gherkin specification. @seed: the real database (triggers on recordings, the linking function),
# rolled back after every scenario. @unit: the bell and the account menu.
# Privileges and failure paths: supabase/tests/database/singer_notifications.test.sql.
#
# Run: npm run test:bdd:seed, npm run test:bdd:unit
@story-4.6.10
Feature: The singer knows about linked recordings
  As a singer
  I want to be told when a recording is linked to me and to find my profile page easily
  So that I know where my name is used

  @seed
  Scenario: Linked by the owner
    Given Ana has an account
    When Bart sets Ana as the singer of a recording
    Then Ana has one notification that Bart added her as singer
    And it names the song

  @seed
  Scenario: Saved again
    Given Ana has an account
    And Bart already set Ana as the singer of a recording
    When Bart saves the same singer again
    Then Ana gets no second notification

  @seed
  Scenario: Linked after sign-up
    Given Bart credited "ana@example.org" on 2 recordings
    When Ana signs up with that address and confirms it
    Then Ana has one notification that Bart added her as singer on 2 recordings

  @seed
  Scenario: A new recording that names the singer straight away
    Given Ana has an account
    When Bart adds a recording with Ana as its singer
    Then Ana has one notification that Bart added her as singer

  @seed
  Scenario: Setting yourself as singer
    When Bart sets himself as the singer of a recording
    Then Bart gets no notification about being added

  @seed
  Scenario Outline: A recording the singer cannot open is not announced
    Given Ana has an account
    When Bart sets Ana as the singer of <a recording>
    Then Ana has no new notification
    And what the notification counts is what Ana's profile page lists

    Examples:
      | a recording                                 |
      | a private recording                         |
      | a recording of a private song               |
      | a published recording whose song is private |

  @seed
  Scenario: Only the recordings the singer can open are counted and named
    Given Ana has an account
    When Bart picks Ana at once for a published recording and a private one
    Then Ana has one notification about 1 recording, naming its song
    And what the notification counts is what Ana's profile page lists

  @seed
  Scenario: A recording already shared with the singer is announced
    Given Ana has an account
    When Bart sets Ana as the singer of a private recording that is shared with her
    Then Ana has one notification about 1 recording, naming its song
    And what the notification counts is what Ana's profile page lists

  @seed
  Scenario: A shared recording of a private song is announced without the title
    Given Ana has an account
    When Bart sets Ana as the singer of a recording of a private song that is shared with her
    Then the notification does not name the song
    And what the notification counts is what Ana's profile page lists

  @seed
  Scenario: A recording the singer cannot open does not use up the day's turn
    Given Ana has an account
    And Bart already set Ana as the singer of a private recording
    And Ana has no new notification
    When Bart sets Ana as the singer of a recording
    Then Ana has one notification that Bart added her as singer

  @seed
  Scenario: Publishing a recording tells its singer
    Given Ana has an account
    And Bart already set Ana as the singer of a private recording
    When Bart publishes that recording
    Then Ana has one notification about 1 recording, naming its song
    And what the notification counts is what Ana's profile page lists

  @seed
  Scenario: Setting the singer and publishing in one save
    Given Ana has an account
    When Bart sets Ana as the singer of a private recording and publishes it in one save
    Then Ana has one notification about 1 recording, naming its song

  @seed
  Scenario: Several recordings published at once
    Given Ana has an account
    And Bart already set Ana as the singer of 2 private recordings
    When Bart publishes those recordings at once
    Then Ana has one notification that Bart added her as singer on 2 recordings

  @seed
  Scenario Outline: Private and public again is not announced again, also a day later
    Given Ana has an account
    And <the singer was told>
    And more than a day has passed
    When Bart makes that recording private and publishes it again
    Then Ana gets no second notification

    Examples:
      | the singer was told                                                |
      | Bart already set Ana as the singer of a recording                  |
      | Bart published a private recording of which Ana is the singer      |

  @seed
  Scenario: Sharing a private recording later sends only the share notification
    Given Ana has an account
    And Bart already set Ana as the singer of a private recording
    When Bart shares that recording with Ana
    Then Ana has only the notification about the share

  @seed
  Scenario: Private recordings linked after sign-up are not announced
    Given Bart credited "ana@example.org" on 2 private recordings
    When Ana signs up with that address and confirms it
    Then both recordings are linked to Ana
    And Ana has no new notification

  @seed
  Scenario: No e-mail address in the notification
    Given Ana has an account
    And Bart's profile name is an e-mail address and so is the song title
    When Bart sets Ana as the singer of that song's recording
    Then the notification to Ana contains no e-mail address

  @seed
  Scenario: Removing and setting the same singer again cannot be used to spam
    Given Ana has an account
    And Bart already set Ana as the singer of a recording
    And Ana dismisses her notification
    When Bart removes Ana and sets her again 3 times
    Then Ana has no new notification

  @seed
  Scenario: A day later the same owner can be heard again
    Given Ana has an account
    And Bart already set Ana as the singer of a recording
    And more than a day has passed
    When Bart sets Ana as the singer of a recording
    Then Ana has 2 notifications

  @seed
  Scenario: A rolled back account leaves no notification behind
    Given Bart credited "ana@example.org" on 2 recordings
    And Ana signs up with that address and confirms it
    When the server gives the credit back because the account is removed again
    Then Ana has no new notification
    And no record of that notification remains

  @unit
  Scenario: The notification leads to the singer's own profile page
    Given a notification that Bart added Ana as singer on 2 recordings
    When Ana opens it
    Then it reads that Bart added her as singer on 2 recordings
    And it leads to her own profile page

  @unit
  Scenario: Own profile
    When a signed-in member opens the account menu
    Then it has a link to their own profile page
