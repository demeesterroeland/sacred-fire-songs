---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 8.1.3 (#709) review fixes: §7.15 describes the refused-token slot that is reserved before the token lookup (concurrent requests stay within the limit), the opt-in `MCP_TRUST_PROXY` (X-Forwarded-For is ignored without it), the lockout trade-off for valid tokens on an address over the limit, the 503 for a JWT secret under 32 characters, the invariant that the minted JWT never leaves the server or reaches the Auth API, and that compose and `.env.example` carry no default JWT secret. The two story status lines are separated by a line.
