# 🔥 Sacred Fire Songs

> A digital songbook for medicine music ceremonies — ChordPro editing, transposition, and playlist management, built for musicians who play in circle.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-postgres-3FCF8E?logo=supabase)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![PWA](https://img.shields.io/badge/PWA-installable-purple)](https://web.dev/progressive-web-apps/)
---

## Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home.png" width="280"/><br/><sub>Home — library stats and category browser</sub></td>
    <td align="center"><img src="docs/screenshots/search.png" width="280"/><br/><sub>Search options — filter by category, tags, visibility, and content type</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/library.png" width="280"/><br/><sub>Library — smart playlists, recently viewed, and private playlists</sub></td>
    <td align="center"><img src="docs/screenshots/editor.png" width="280"/><br/><sub>Song editor — ChordPro notation with live chord highlighting and category tagging</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/settings.png" width="280"/><br/><sub>Settings — appearance, screen wake lock, and upcoming performance features</sub></td>
    <td></td>
  </tr>
</table>

---

## What it does

Sacred Fire Songs is a collaborative web app for ceremony musicians to store, share, and perform medicine songs. Songs are written in [ChordPro](https://www.chordpro.org/) notation — chords sit above lyrics in a clean, readable format that works on any screen size.

It's designed for **use in ceremony**: large readable text, screen wake lock so the display never sleeps, real-time transposition, and a mobile-first layout that works offline as an installed PWA.

---

## Features

- **ChordPro editor** — full ChordPro notation with live auto-sizing and smart paste from any text source
- **Transposition** — music-theory-aware key shifting (C → G, Am → Em, etc.) powered by ChordSheetJS
- **Playlists** — build ordered playlists with drag-and-drop, shareable links, and visibility control
- **Category filtering** — 32 subcategories across 6 groups (Elements, Nature, Language, Lineage, Healing, Spiritual) — see [`docs/design/categories.md`](docs/design/categories.md)
- **Screen Wake Lock** — keeps the screen on during ceremony so songs stay visible
- **Role-based access** — Guest → Member → Gatekeeper → Admin; gatekeepers review and curate the song library
- **PWA** — installable on any phone or tablet; launches in standalone mode with branded splash screen
- **Auth** — email + magic link via Supabase, with onboarding flow

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19 |
| Styling | Tailwind CSS v4 |
| ChordPro | [ChordSheetJS](https://github.com/martijnversluis/ChordSheetJS) |
| Backend / DB | Supabase (Postgres + Row-Level Security) |
| Auth | Supabase Auth (email OTP) |
| Data fetching | TanStack Query v5 |
| Animation | Framer Motion |
| Testing | Vitest |
| Deployment | Self-hosted: Docker Compose (`docker-compose.yml`) with the app and migrator images from GHCR — see [Self-host stack](#self-host-stack-jwt-secret-and-api-keys) |

---

## Getting started

```bash
# 1. Clone
git clone https://github.com/your-org/sacred-fire-songs.git
cd sacred-fire-songs

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Self-hosting: set OPERATOR_NAME and OPERATOR_CONTACT_EMAIL (server-side, never NEXT_PUBLIC_) so the /terms and /privacy pages say who runs your server
# Add your Supabase URL and anon key
# Optional visitor statistics (off by default): see "Visitor statistics" below
# Local development: leave SITE_URL empty (see "Public address" below before you host it for others)

# 4. Run locally
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Local Supabase and mail catcher

`npx supabase start` (Supabase CLI 3.x, installed with `npm install`) starts the local database and auth stack from `supabase/config.toml`, with the API on `http://127.0.0.1:54321`. Auth e-mails (sign-up confirmation, magic link) are not really sent: the local mail catcher (`[local_smtp]` section) shows them at [http://127.0.0.1:54324](http://127.0.0.1:54324). To send the app's own e-mails there too, set `SMTP_HOST=127.0.0.1` and `SMTP_PORT=54325` in `.env.local`.

### Ports: CLI dev stack vs. self-host compose

The two stacks use separate host ports, so both can run on one machine (#654):

| Service | Supabase CLI dev stack (`supabase/config.toml`) | Self-host stack (`docker-compose.yml`) |
| :--- | :--- | :--- |
| API | 54321 | 55321 (`SFS_API_PORT`) |
| Postgres | 54322 | 55322 (`SFS_DB_PORT`) |
| Studio | 54323 | 55323 (`SFS_STUDIO_PORT`) |
| Mail catcher (UI / SMTP) | 54324 / 54325 | — (use your own SMTP) |
| App | 3000 (`npm run dev`) | 3000 |

When you change `SFS_API_PORT`, set the same port in `NEXT_PUBLIC_SUPABASE_URL` (and `API_EXTERNAL_URL`, if set).

### Public address (`SITE_URL`)

`SITE_URL` is the address your members open, for example `https://songs.example.org`. Links in e-mails and the redirect after an e-mail link (`/auth/confirm`, `/auth/callback`) go there. Leave it empty for local development.

**Upgrading a server that others use:** check `SITE_URL` before you update. The redirect after an e-mail link now goes to `SITE_URL`; before, it followed the address of the request. `docker-compose.yml` uses `http://localhost:3000` when it is not set, which would send members to their own computer. Use one public address: a sign-in is stored for the address that was opened, so a member who opens a link on a second address arrives on `SITE_URL` without being signed in.

### Deleting accounts

A member can delete their own account, and an admin can delete any account. The account is blocked at once and deleted for good after 14 days. That last step needs a scheduler on your server, so the app offers it only when you set this up:

1. Set `CRON_SECRET` in `.env` to a random value of at least 32 characters (`openssl rand -hex 32`). `SUPABASE_SECRET_KEY` must be set too.
2. Let a scheduler call the app once a day, for example with cron:

   ```bash
   curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" https://songs.example.org/api/cron/account-deletions
   ```

When a mail server is set (`SMTP_HOST`), the person gets an e-mail with the date and how to stop the deletion. Somebody who asked for it themselves gets a button to keep the account; that needs `SITE_URL`. Set `OPERATOR_CONTACT_EMAIL` so that the e-mail says whom to contact. If you change `CRON_SECRET`, the buttons in e-mails sent before stop working; an admin can still undo those deletions.

The answer of the daily call has only numbers, for example `{"deleted":1,"failed":0}`. It is an error (status 500) when an account could not be deleted; that account stays blocked and the next call tries again. Calling it more often does no harm.

Deleted accounts stay in the database backups you made before. Remove old backups after a fixed period.

### Cleaning up recording files

When a song is deleted, its recordings go too, but their audio files stay in the storage. A second daily call finds such files. It needs the same `CRON_SECRET` and `SUPABASE_SECRET_KEY` as above:

```bash
curl -sS --fail-with-body -X POST -H "Authorization: Bearer $CRON_SECRET" https://songs.example.org/api/cron/recording-cleanup
```

By default the call only reports, for example `{"leftoverFiles":4,"leftoverBytes":5242880,"recordingsWithoutFile":0,"removed":0,"overLimit":false}`. Files of the last day do not count, because an upload may still be running.

To remove the files, set `RECORDING_CLEANUP_MAX` in `.env` to the number of files one run may remove (at most 100000), for example `50`. Look at a report first. Removed files cannot be brought back without a backup of the storage. The server log lists every removed file, on one line per 100 files (`[recordingCleanup] removed 2 files: ["…","…"]`).

- **More files than the limit:** the run removes nothing and answers with status 500 and `"overLimit":true`. Find out why before you raise the limit.
- **After you put back a database backup:** set `RECORDING_CLEANUP_MAX=0` first. Recordings made after that backup are no longer in the database, so their files look left behind. The limit only stops a run with more files than the limit: with a limit of 50 and 10 lost recordings, the next run removes their audio for good.
- **`recordingsWithoutFile`:** recordings whose audio is missing. They are only counted, never removed.

### AI assistants (MCP)

Members can connect Claude Code, Cursor or Claude Desktop to the songbook with a personal access token. It is **off by default**: `/api/mcp` answers 404 until you set `MCP_ENABLED=true`.

- Running a server: [Host the MCP server](docs/guides/mcp-self-hosting.md)
- Connecting a client: [Connect an AI assistant](docs/guides/mcp-client-setup.md)

### Visitor statistics (optional)

The app can load the script of a cookieless analytics tool that **you** run (for example GoatCounter or Umami). It is **off by default**: with no variables set the app loads no script, makes no extra request and behaves as before. You need no analytics tool to run or develop it. The tool itself is not part of this repository.

| Variable | Meaning |
| --- | --- |
| `ANALYTICS_SCRIPT_URL` | The tool's script: an absolute `http(s)` URL on your own host, or a path on your own site such as `/stats/script.js`. Empty or invalid: nothing is loaded. |
| `ANALYTICS_SITE_ID` | The value of the tool's site attribute: a site id, or for GoatCounter its collect endpoint. Optional. |
| `ANALYTICS_SITE_ATTR` | The attribute's name, `data-website-id` by default; `data-goatcounter` for GoatCounter. Only `data-*` names are accepted. |

They are server variables read on each request (never `NEXT_PUBLIC_`: the image is built once), so you can switch the tag on or off by restarting the container; `docker-compose.yml` passes them through. What the app does when it is on:

- One `<script defer src>` from your host, no inline code, no cookie and no local storage written by the app. Use `https://` for the script URL, except for `localhost`.
- **Guests only.** For a signed-in visitor the tag is not rendered, and neither while the request carries a session cookie, so members, gatekeepers and admins are not counted. There is no tag on `/auth/*` (sign-in, sign-up, password reset: their query strings can hold e-mail addresses) or `/admin/*`. Signing in leaves with a full page load, so a script that a guest page loaded does not stay active for the member's pages.
- **Do Not Track and Global Privacy Control:** a request with `DNT: 1` or `Sec-GPC: 1` gets no tag. The tag also carries `data-do-not-track="true"`.
- **No query strings or fragments:** the tag carries `data-exclude-search="true"`, `data-exclude-hash="true"` and `data-do-not-track="true"`. **Only tools that know these attributes act on them (Umami does).** Other tools, for example GoatCounter, ignore them: set query-string and fragment stripping in the tool itself. Public pages can carry personal data in the URL, such as search text (`/songs?q=…`) or a `?next=` link. Check what your tool records before you rely on it.
- **Service worker:** it answers page navigations only, so the script and the collect request are never cached and an unreachable analytics host does not affect the offline page.
- **CSP:** the app sets no `Content-Security-Policy` itself. If your reverse proxy sets one, add your analytics host to `script-src` and `connect-src` there.
- The `/privacy` page does not mention the tool. Tell your visitors yourself when you switch it on.

### Self-host stack: JWT secret and API keys

`docker-compose.yml` needs your own `JWT_SECRET` (#822). Anyone who knows this secret can sign a session for any user, so there is no default: while it is not set, every `docker compose` command stops with `required variable JWT_SECRET is missing a value`. This also applies to `docker compose up app`, because Compose reads the whole file. `ANON_KEY` and `SERVICE_ROLE_KEY` are JWTs signed with the secret, so the three belong together.

1. Make a secret and sign both keys with it (bash and `openssl`; the keys are valid for 5 years):

   ```bash
   JWT_SECRET=$(openssl rand -hex 32)
   b64url() { openssl base64 -A | tr '+/' '-_' | tr -d '='; }
   sign_key() {
     local now body
     now=$(date +%s)
     body=$(printf '{"alg":"HS256","typ":"JWT"}' | b64url).$(printf '{"role":"%s","iss":"supabase","iat":%d,"exp":%d}' "$1" "$now" "$((now + 157680000))" | b64url)
     printf '%s.%s\n' "$body" "$(printf '%s' "$body" | openssl dgst -sha256 -hmac "$JWT_SECRET" -binary | b64url)"
   }
   echo "JWT_SECRET=$JWT_SECRET"
   echo "ANON_KEY=$(sign_key anon)"
   echo "SERVICE_ROLE_KEY=$(sign_key service_role)"
   ```

2. Put the three lines in `.env`. Set `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the new `ANON_KEY` and `SUPABASE_SECRET_KEY` to the new `SERVICE_ROLE_KEY`. Leave `SUPABASE_JWT_SECRET` unset: the app gets `JWT_SECRET`.
3. Check the file with `docker compose config --quiet`, then run `docker compose up -d`.

**Upgrading an install that never set `JWT_SECRET`:** it ran on the public Supabase demo secret. Follow the same steps before you update. Containers that already run keep running, but no `docker compose` command works on them (not even `ps`, `logs` or `down`) until the variable is set. The database and the recordings are not touched; sessions signed with the old secret stop working, so members may have to sign in again. Replace the old keys everywhere you use them (scripts, importers). An install that already sets its own `JWT_SECRET` has nothing to do.

---

## Project structure

```
app/          # Next.js App Router pages
components/   # UI components
lib/          # Shared utilities, Supabase clients, ChordPro parsing
supabase/     # Migrations and seed data
docs/
  design/     # DB schema, UI mockups, categories reference
  logbook/    # Epic & user stories, session walkthroughs
  plans/      # Implementation plans
```

---

## Developer Workflow

For a comprehensive guide on how we develop, test, and deploy features (including our GitHub Actions CI/CD Docker setup, preview environments, and QA testing rules), please read the [Software Development Life Cycle (SDLC) Guide](docs/guides/development-workflow.md).

---

## Contributing

1. Check [`docs/logbook/epic&user stories.md`](docs/logbook/epic%26user%20stories.md) for open stories
2. Branch from `develop` (Gitflow): `feat/<issue>-<desc>`, `fix/…`, `chore/…` or `docs/…` (`scripts/cicd/start-issue.sh <issue> <type> <desc>`); urgent production fixes use `hotfix/<issue>-<desc>` from `main`
3. Run tests: `npm run lint`, `npx tsc --noEmit`, `npm run test:coverage` (unit tests with the coverage ratchet), `npm run test:bdd:unit` (all test layers: [TESTING.md](TESTING.md))
4. Open a PR into `develop` with a Conventional Commit title, e.g. `feat(songs): add capo hint`

Direct commits to `main` or `develop` are not allowed. See [git-workflow.md](docs/guides/git-workflow.md).
