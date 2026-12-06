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
| Deployment | Vercel (prod) · self-hosted beta — see [Beta Deployment](docs/beta-deployment.md) |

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
3. Run tests: `npm run lint`, `npx tsc --noEmit`, `npm run test:coverage` (unit tests with the coverage ratchet), `npm run test:bdd:unit`
4. Open a PR into `develop` with a Conventional Commit title, e.g. `feat(songs): add capo hint`

Direct commits to `main` or `develop` are not allowed. See [git-workflow.md](docs/guides/git-workflow.md).
