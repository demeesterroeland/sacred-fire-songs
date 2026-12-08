# Sacred Fire Songs – What a personal access token may never do (Story 8.1.7, issue #713)
# Version: 1.0 | Date: Dec 8, 2026
#
# The owner decisions of Dec 8, 2026 (epic #681 §6), enforced in the database: a token session never has an admin's or
# gatekeeper's rights over other members, never publishes a song and never touches recordings. Layering:
#   @seed – the claims of a token session against the local database (rolled-back transaction). Details in pgTAP:
#           supabase/tests/database/pat_member_limits.test.sql.
#
# Run: npm run test:bdd:seed
#
# Changelog
#   1.0 – Dec 8, 2026 – Initial catalogue for Story 8.1.7.

@mcp @story-8.1.7
Feature: A personal access token never acts on others or publishes for its owner
  As a Member, I want my AI assistant to stay inside my own library,
  so that it can never change what belongs to someone else or make anything public.

  @seed
  Scenario Outline: What the account may do in the browser, its token may not
    Given "<email>" uses an access token with every scope
    When that token session tries to <change>
    Then nothing is changed
    And the same change still works for "<email>" in the browser

    Examples:
      | email                  | change                                      |
      | admin@sfs.example      | rename another member's public playlist     |
      | admin@sfs.example      | add a song to another member's playlist     |
      | gatekeeper@sfs.example | rename another member's public playlist     |
      | gatekeeper@sfs.example | add a song to another member's public playlist |
      | member@sfs.example     | delete their own playlist                   |
      | admin@sfs.example      | change another member's name                |
      | admin@sfs.example      | change another member's notifications       |
      | member@sfs.example     | publish their own song                      |
      | member@sfs.example     | unpublish their own song                    |
      | member@sfs.example     | rename their own recording                  |
      | member@sfs.example     | publish their own recording                 |
      | member@sfs.example     | share their own recording                   |
      | member@sfs.example     | delete their own recording                  |
