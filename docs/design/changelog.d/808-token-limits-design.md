---
file: docs/design/application-analysis&design.md
date: 2026-12-06
---
Story 8.1.3 (#808): §7.15 describes rate limits that never lock out a valid token (only refused tokens count; lookups run in three capped lanes with a bounded wait and a 5-second timeout, 503 `unavailable`), the trade-off and what `MCP_TRUST_PROXY=false` means for it, IPv6 clients grouped by /64, the song-link functions that refuse a token session, and the contract that the app never gets a literal JWT secret.
