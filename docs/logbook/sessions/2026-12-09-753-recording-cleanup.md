# Story 7.1.14, #753 (second part): no audio left behind

## Tasks

- [x] Migration `20261209010000_check_recording_files.sql`: find audio files that no recording uses
- [x] `POST /api/cron/recording-cleanup`: report by default, remove up to `RECORDING_CLEANUP_MAX` files
- [x] README, `.env.example`, `docker-compose.yml`, design doc
- [x] BDD, pgTAP, Vitest, and a run against a real local storage service
- [x] Review fixes: limit up to 100000 removed in parts of 1000, removed files in the server log, folder placeholders and odd sizes, more database tests
- [ ] Owner check and merge
- Registering a recording on the server moves to #556, which already has it in its scope

## Walkthrough

Deleting a song removes its recordings, but nothing removed their audio. The database now lists the files that no recording names, and an endpoint for the scheduler reports how many there are. Removing is a separate choice of the operator, with one setting that is both the switch and a safety limit: when more files than expected look left behind, the database is probably the one that is wrong, so the run then removes nothing and reports an error.

The review found that a limit of at most 1000 could never clear a larger backlog, because the run refuses whenever there are more files than the limit. The limit now goes up to 100000 and the files go to the storage in parts of 1000. Every removed file is written to the server log, since nothing else records it.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-09 | **Feature/Recording (Story 7.1.14, #753)**: clean-up of leftover files, tests and docs. (estimate) | 2 |
