# Sacred Fire Songs – Personal access token → session bridge (Story 8.1.3, issue #709)
# Version: 1.2 | Date: Dec 6, 2026
#
# Living Gherkin description of how a request with a personal access token acts as its owner and never more
# (Epic 8.1 #681 / Story 8.1.3 #709). Layering:
#   @unit – Cucumber steps in testing/bdd/steps/mcp/pat-session-bridge.steps.ts driving lib/mcp/auth.ts and
#           lib/mcp/scopes.ts with in-memory test doubles; mirrored by Vitest in testing/unit/tests/lib/mcp/.
#   @seed – the same lib/mcp/auth.ts against the local Supabase database: the token lookup is the real
#           fn_resolve_pat (service role), and the minted JWT's claims run the query as the `authenticated`
#           role, exactly as the Supabase API does. Writes run in a rolled-back transaction.
#           pgTAP: supabase/tests/database/pat_sessions.test.sql, pat_session_guards.test.sql,
#           pat_catalog_writes.test.sql.
#   @ci-contract – repository files (docker-compose.yml), checked by testing/support/composeSecrets.ts.
#
# Run: npm run test:bdd:unit, npm run test:bdd:seed, npm run test:bdd:ci-gate
#
# Changelog
#   1.2 – Dec 6, 2026 – #822: token sessions cannot curate the catalog; the self-host stack needs its own JWT secret.
#   1.1 – Dec 6, 2026 – #808: rate limits never lock out valid tokens; song-link functions refuse token sessions.
#   1.0 – Dec 6, 2026 – Initial catalogue for Story 8.1.3 acceptance criteria.

@mcp
Feature: A personal access token acts as its owner and never more
  As a Member, I want a request with my token to act exactly as me and never more,
  so that an AI assistant cannot see or change what I could not.

  @seed
  Scenario: A token reads what its owner may read
    Given the member "member@sfs.example" has an access token with scopes "songs:read"
    When a request with that token reads the songs
    Then it gets public songs and the member's own private songs
    And it never gets another member's private song

  @seed
  Scenario Outline: A token never escalates privileges
    Given the member "admin@sfs.example" has an access token with scopes "songs:read,library:read,library:write,songs:write"
    When a request with that token calls the sensitive function "<function>"
    Then the call is refused with "Not allowed with a personal access token"

    Examples:
      | function                |
      | admin_set_user_role     |
      | fn_catalog_edits_export |
      | fn_create_pat           |

  @unit
  Scenario: Scopes narrow what a token may do
    Given a valid access token with only the scope "songs:read"
    When a request with that token needs the scope "library:write"
    Then it is refused with the error "insufficient scope"

  @seed
  Scenario Outline: A revoked or expired token stops working at once
    Given the member "member@sfs.example" has an access token with scopes "songs:read"
    And that token is <state>
    When a request uses that token
    Then it is refused with status 401 and no session is created

    Examples:
      | state   |
      | revoked |
      | expired |

  @unit
  Scenario: Anonymous clients are rate limited
    Given a client without a token at address "203.0.113.7"
    When it makes more calls than the anonymous rate limit allows
    Then further calls get "rate limited" until the window resets
    And a client with a valid token at the same address is not affected

  @story-8.1.3 @unit
  Scenario: Junk tokens do not block a valid token
    Given the proxy is not trusted
    And 10 requests with unknown tokens were refused
    When a request arrives with a valid token
    Then it is served, not rate limited

  @story-8.1.3 @unit
  Scenario: Concurrent valid requests are not refused by the lookup cap
    Given 25 concurrent requests with valid tokens from one address
    Then none is answered "rate_limited" by the refused-token limiter

  @story-8.1.3 @ci-contract
  Scenario: The app never gets a literal JWT secret
    Given docker-compose.yml
    Then the app's SUPABASE_JWT_SECRET is a variable reference without a literal value or fallback
    And the same file with a literal SUPABASE_JWT_SECRET is rejected

  @story-8.1.3 @ci-contract
  Scenario Outline: A literal JWT secret is found anywhere in the compose file
    Given docker-compose.yml
    And its service "migrator" has a literal JWT secret in its <place>
    When the contract checks the compose file
    Then it fails and names the service "migrator"

    Examples:
      | place           |
      | environment     |
      | build arguments |

  @story-8.1.3 @ci-contract
  Scenario: The stack does not start on the public demo secret
    Given docker-compose.yml
    And JWT_SECRET is not set
    When the compose file is rendered
    Then it fails with a message that names JWT_SECRET

  @story-8.1.3 @ci-contract
  Scenario: The whole stack uses the JWT secret of the install
    Given docker-compose.yml
    And JWT_SECRET is set to a test value
    When the compose file is rendered
    Then every JWT secret in it is that test value

  @story-8.1.3 @seed
  Scenario Outline: A token session cannot link songs
    Given the member "<email>" has an access token with scopes "songs:read,library:read,library:write,songs:write"
    When a request with that token calls the sensitive function "<function>"
    Then the call is refused with "Not allowed with a personal access token"

    Examples:
      | email              | function                        |
      | member@sfs.example | fn_link_song_as_version         |
      | admin@sfs.example  | fn_link_song_as_version         |
      | admin@sfs.example  | fn_accept_song_link_suggestion  |
      | admin@sfs.example  | fn_decline_song_link_suggestion |
      | admin@sfs.example  | fn_reopen_song_link_suggestion  |

  @story-8.1.3 @seed
  Scenario Outline: An admin's token session cannot change the catalog directly
    Given the member "admin@sfs.example" has an access token with scopes "songs:read,library:read,library:write,songs:write"
    When a request with that token tries to <write>
    Then nothing changes
    And the same write still works for that admin in the browser

    Examples:
      | write                              |
      | move a translation to another song |
      | delete a song                      |
