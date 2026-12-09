# E-mail Templates (UX v3)

**Version:** 1.7 | **Date:** Dec 8, 2026 | **Story:** 6.2.27 (#632) | **Epic:** 6.2 (#498)

## Changelog

| Version | Date | Change |
| :--- | :--- | :--- |
| 1.7 | Dec 8, 2026 | Story 3.6.14 (#912): `account-deletion.html` and `account-deletion-by-admin.html` are the design references of the e-mail about the deletion of an account (built in code by `lib/notifications/accountDeletionEmail.ts`). |
| 1.6 | Dec 8, 2026 | Chore 10.1.19 (#903): the e-mail template test is named where it is now. |
| 1.5 | Dec 6, 2026 | Story 3.6.7 (#674): `singer-invite.html` is the design reference of the invitation the app sends to a credited singer (built in code by `lib/notifications/singerInviteEmail.ts`). |
| 1.4 | Dec 5, 2026 | `invite.html` is now sent by Admin → Users → Invite user (Story 3.6.2, #275). |
| 1.3 | Dec 5, 2026 | Review fixes: the e-mail changed notice uses `{{ .OldEmail }}` and `{{ .Email }}` (notices get no `{{ .NewEmail }}`); notification `content_path` is relative to `supabase/`; self-hosting covers the notice variables and HTTP-served templates; Outlook width wrapper; generated HTML files carry no version header. |
| 1.2 | Dec 5, 2026 | Note: e-mails sent by hand from the Supabase dashboard (magic link, recovery) are server-initiated and land on a `#access_token=` fragment the app does not read; ask the user to use *Forgot password* in the app instead. Route test for `/auth/confirm`. |
| 1.1 | Dec 5, 2026 | The invite link points at `/auth/confirm?token_hash=…&type=invite` instead of `{{ .ConfirmationURL }}` (an admin-created invite carries no PKCE verifier, so the default link ends in a `#access_token=` fragment that the PKCE browser client rejects). `/auth/confirm` sends invite links to `/auth/finish-registration` by default. |
| 1.0 | Dec 5, 2026 | All e-mails share one UX v3 layout and the token colours. New templates: invite, re-authentication, password changed, e-mail changed, and `recording-shared.html` (design reference of the in-app notification). The HTML files are generated (`npm run emails:build`) and wired in `supabase/config.toml`. |

## What is here

| File | Sent by | `supabase/config.toml` section |
| :--- | :--- | :--- |
| `signup-confirm.html` | Auth server, sign-up confirmation | `[auth.email.template.confirmation]` |
| `invite.html` | Auth server, admin invite (Story 3.6.2) | `[auth.email.template.invite]` |
| `magic-link.html` | Auth server, magic link | `[auth.email.template.magic_link]` |
| `password-reset.html` | Auth server, password reset | `[auth.email.template.recovery]` |
| `change-email.html` | Auth server, e-mail change | `[auth.email.template.email_change]` |
| `reauthentication.html` | Auth server, re-authentication code (not used by the app yet) | `[auth.email.template.reauthentication]` |
| `password-changed.html` | Auth server notice (off) | `[auth.email.notification.password_changed]` |
| `email-changed.html` | Auth server notice (off) | `[auth.email.notification.email_changed]` |
| `recording-shared.html` | **Design reference only.** The app builds this e-mail in code (`lib/notifications/email.ts`, copy from `messages/*`) | — |
| `singer-invite.html` | **Design reference only.** The app builds this e-mail in code when an owner credits a singer who has no account (`lib/notifications/singerInviteEmail.ts`, Story 3.6.7); no account is created, the button leads to the sign-up page | — |
| `account-deletion.html`, `account-deletion-by-admin.html` | **Design reference only.** The app builds this e-mail in code when the deletion of an account is requested (`lib/notifications/accountDeletionEmail.ts`, Story 3.6.14). The first is for somebody who asked for it themselves and has the button *Keep my account*; the second is for a request by an admin and has no button | — |

The two notices stay `enabled = false` until a story turns them on.

**Why the invite link is different:** every other link is requested by the browser (PKCE), so `{{ .ConfirmationURL }}` ends in `?code=` and the session is exchanged in the browser. An invite is created by the server (admin API) and has no PKCE verifier, so its `{{ .ConfirmationURL }}` ends in a `#access_token=` fragment that the browser client refuses. `invite.html` therefore links to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/auth/finish-registration`; the route verifies the hash on the server and sets the session cookie. Self-hosters: `SiteURL` (`site_url` / `GOTRUE_SITE_URL`) must be the public URL of the app.

**Dashboard e-mails:** a magic link or recovery e-mail sent by hand from the Supabase dashboard is server-initiated too, so it ends in the same `#access_token=` fragment and does not sign the user in. Let users request these themselves in the app (*Forgot password*, magic-link sign-in) instead.

## One layout, one source

Every e-mail is rendered by `lib/notifications/emailLayout.ts`: wordmark header, title and body, **one** primary button in the accent colour, the action URL as a plain-text link under the button, and a muted footer. Colours are the *light* hex values of the UX v3 tokens (`lib/design/emailTokens.ts`; e-mail clients do not support CSS variables). Tables and inline styles only: no images, web fonts, flex, gradients or shadows.

The auth templates are defined in `lib/notifications/emailTemplates.ts`. **Do not edit the HTML files by hand**: change the definition and run

```bash
npm run emails:build
```

`testing/unit/tests/lib/design/emailTemplates.test.ts` fails when a file differs from the generator, when a colour is not a token, when text is smaller than 12 px, or when a template is not wired in `supabase/config.toml`.

Template variables are filled in by the auth server: `{{ .ConfirmationURL }}`, `{{ .Token }}`, `{{ .TokenHash }}`, `{{ .Email }}`, `{{ .NewEmail }}` (e-mail change template only) and `{{ .SiteURL }}`. The security notices get `{{ .Email }}` and, for the e-mail changed notice, `{{ .OldEmail }}`; `{{ .Email }}` is then the new address.

The generated `.html` files carry no version header or changelog (they must equal the generator output); this README tracks their changes. The copy is English: the auth server renders one template for every user.

## Applying the templates

**Local development (Supabase CLI):** nothing to do. `supabase/config.toml` points `content_path` at these files. Template paths (`[auth.email.template.*]`) are relative to the repository root; notification paths (`[auth.email.notification.*]`) are relative to `supabase/`, hence `../docs/…`. Restart the stack (`npx supabase stop && npx supabase start`) after changing a template; the mails show up in the local mail catcher at `http://127.0.0.1:54324`.

**Self-hosting:** the auth server (GoTrue) reads a template from a URL or a file, per e-mail type. Mount or publish these files and point each variable at its file, for example in your auth service environment:

| Variable | File |
| :--- | :--- |
| `GOTRUE_MAILER_TEMPLATES_CONFIRMATION` | `signup-confirm.html` |
| `GOTRUE_MAILER_TEMPLATES_INVITE` | `invite.html` |
| `GOTRUE_MAILER_TEMPLATES_MAGIC_LINK` | `magic-link.html` |
| `GOTRUE_MAILER_TEMPLATES_RECOVERY` | `password-reset.html` |
| `GOTRUE_MAILER_TEMPLATES_EMAIL_CHANGE` | `change-email.html` |
| `GOTRUE_MAILER_TEMPLATES_REAUTHENTICATION` | `reauthentication.html` |
| `GOTRUE_MAILER_TEMPLATES_PASSWORD_CHANGED_NOTIFICATION` | `password-changed.html` |
| `GOTRUE_MAILER_TEMPLATES_EMAIL_CHANGED_NOTIFICATION` | `email-changed.html` |

The auth server fetches each template over HTTP(S), so the value is a URL the auth container can reach (for example a small static file server next to it). The notices are only sent when `GOTRUE_MAILER_NOTIFICATIONS_PASSWORD_CHANGED_ENABLED` / `GOTRUE_MAILER_NOTIFICATIONS_EMAIL_CHANGED_ENABLED` are `true` (leave them off until a story turns them on). The repository's docker-compose setup does not wire any of this yet. Set the matching `GOTRUE_MAILER_SUBJECTS_*` variables for the subjects (the subjects in `supabase/config.toml` are a good start). Hosted Supabase projects paste the same HTML into *Authentication → E-mail templates* in the dashboard. Without any of this, the auth server falls back to its plain default e-mails; sign-in keeps working.
