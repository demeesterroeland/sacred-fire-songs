# Version: 1.0 | Date: Dec 6, 2026
# Changelog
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
