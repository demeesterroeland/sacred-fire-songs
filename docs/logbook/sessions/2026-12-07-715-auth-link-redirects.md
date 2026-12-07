# #715, #845: auth link redirects and the name step for new members

## Tasks

- [x] Redirects of `/auth/confirm` and `/auth/callback` on `SITE_URL`, else relative (#715)
- [x] Error page takes `reason=`; `error_code` of the auth server shown; `HEAD` does not use up a link (#715)
- [x] A sign-up link that cannot sign in leads to sign-in and keeps the return page, 8 locales (#715)
- [x] Name step first after sign-up, once at sign-in for members without a name; no admin target (#845)
- [x] Real flow with a production build, a throwaway stack with a mail catcher and a local reverse proxy
- [x] Review fixes: chosen password recorded on every path, `.env.example` without `SITE_URL` and README upgrade note, plain name-step text at sign-in (8 locales), signed-in account named on the sign-up error page, return page kept, small points
- [ ] CI green, owner review and merge

## Walkthrough

Behind a reverse proxy `request.url` is the listen address, so a failed link ended on `0.0.0.0`. One helper (`lib/auth/siteRedirect.ts`) now builds those redirects. The proxy's redirects were checked on a standalone build listening on `0.0.0.0` and are relative already.

Checked against a local auth server: the address is confirmed on the first click of a sign-up link, before the app exchanges the code. A browser without the sign-up cookies therefore ends with a confirmed account and no session, and a second click returns `error_code=otp_expired`. Found on the way: the error page's own `?code=` was read by the Supabase browser client as an authorization code, which deleted a pending PKCE verifier.

The name check is a hop at sign-in (`/auth/continue`), not a gate in the proxy, so it cannot loop or lock anyone out. To confirm: a member without a name is asked at every sign-in until a name is saved, and there is no skip button on the step.

Review round: the flag `password_set` was only set by the name step itself, so an invited person who had just chosen a password elsewhere was asked again. It now travels in the same call as the password; checked against a local auth server that a refused password records nothing and that other metadata stays. The Russian, Quechua and Portuguese wording of the new sentences needs a native check.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Fix/Auth (#715, #845)**: analysis, red/green cycles, real-flow checks, docs. (estimate) | 3.5 |
| 2026-12-07 | **Fix/Auth (#715, #845)**: review fixes. (estimate) | 2 |
