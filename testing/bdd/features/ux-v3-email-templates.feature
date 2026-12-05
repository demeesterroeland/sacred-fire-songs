# Version: 1.2 | Date: Dec 5, 2026
# Changelog
# 1.2 | Dec 5, 2026 | Review fixes (#632): notices tell the member what to do; the e-mail changed notice uses {{ .OldEmail }} and {{ .Email }} (notices get no {{ .NewEmail }}).
# 1.1 | Dec 5, 2026 | Review fix (#632): the invite links to /auth/confirm with the token hash, not the implicit-flow {{ .ConfirmationURL }}.
# 1.0 | Dec 5, 2026 | Story 6.2.27 (#632): all e-mails (8 auth e-mail types, incl. the new invite, plus the recording-shared notification) use one UX v3 layout and only token colours. Executable over the layout code and the generated files in docs/design/emails/ (Vitest: testing/unit/tests/design/emailTemplates.test.ts).
@story-6.2.27
Feature: E-mails follow the UX v3 design
  As a member or guest receiving an e-mail from Sacred Fire Songs
  I want every e-mail to look like the current UX v3 app
  So that the mails feel trustworthy, readable and clearly from the same product

  @unit
  Scenario: Every e-mail uses the shared UX v3 layout
    Given all e-mails of the app
    Then each uses the shared layout: wordmark header, body text, a muted footer
    And no e-mail contains gradients, glow or box shadows, or an emoji logo

  @unit
  Scenario: Only UX v3 token colours are used
    Given all e-mails of the app
    Then every colour is one of the UX v3 token hex values
    And the accent colour appears only on the primary button

  @unit
  Scenario: Text stays readable
    Given all e-mails of the app
    Then no text is smaller than 12 px
    And body and footer text reach at least 4.5:1 contrast on their background

  @unit
  Scenario: The primary link always works
    Given all e-mails of the app
    Then the action URL is also shown as a plain-text link below each button

  @unit
  Scenario: Every auth e-mail type has a template
    Given the auth e-mail types confirmation, invite, magic link, recovery, e-mail change, re-authentication, password changed and e-mail changed
    Then each has a template in "docs/design/emails/" that is generated from the layout code
    And each is wired in "supabase/config.toml" with its content_path
    And the two security notices stay disabled

  @unit
  Scenario: New templates use the right placeholders
    Given the invite template
    Then it contains "{{ .TokenHash }}" in the button and the fallback link
    And it links to "/auth/confirm" and not to "{{ .ConfirmationURL }}"
    And the re-authentication template shows "{{ .Token }}" as the code in large text
    And the password changed and e-mail changed notices contain no sign-in link
    And each notice tells the member what to do if they did not make the change
    And the e-mail changed notice names the old and the new address

  @unit
  Scenario: Auth placeholders are preserved
    Given the sign-up, magic link, password reset and change e-mail templates
    Then each contains "{{ .ConfirmationURL }}" once in the button and once in the fallback link

  @unit
  Scenario Outline: Recording-shared e-mail copy exists in every locale
    Given the recording-shared e-mail is rendered with locale "<locale>"
    Then the subject, greeting, button, fallback and footer come from the "<locale>" messages
    And it uses the shared layout

    Examples:
      | locale |
      | en     |
      | nl     |
      | es     |
      | it     |
      | ru     |
      | qu     |
      | fr     |
      | pt     |
