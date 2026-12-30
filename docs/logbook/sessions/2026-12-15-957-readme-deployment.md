# Docs, #957: README deployment row

## Tasks

- [x] Replace the outdated Deployment row in the README Tech stack table
- [x] Remove the link to the deleted `docs/beta-deployment.md`
- [ ] CI green, owner review and merge

## Walkthrough

The Tech stack table in `README.md` still named the old hosted production setup and a "self-hosted beta" with a link to `docs/beta-deployment.md`, a file that no longer exists. The row now says the app is self-hosted with Docker Compose (`docker-compose.yml`) and the app and migrator images from GHCR, and links to the README section "Self-host stack: JWT secret and API keys". No code, test or versioned docs file changed.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-15 | **Docs (#957)**: README deployment row brought up to date. (estimate) | 0.25 |
