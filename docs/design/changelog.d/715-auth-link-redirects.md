---
file: docs/design/application-analysis&design.md
date: 2026-12-07
---
§6.18 (#715, #845): redirects of `/auth/confirm` and `/auth/callback` use `SITE_URL` or a relative `Location`, never the listen address or `x-forwarded-host`; the error page takes `reason=` instead of `code=` (which the browser client read as a PKCE code); `error_code` from the auth server is shown; a sign-up link that cannot sign in leads to sign-in; new members and members without a name are asked for it at sign-in (`/auth/continue`). A password set on any of the four paths is recorded (`password_set`), the name step reached by signing in only says that the name is missing, and the sign-up error page names the account of a signed-in visitor.
