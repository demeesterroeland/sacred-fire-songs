# Story 7.1.14, #753 (follow-up): removed files on one log line

## Tasks

- [x] The recording clean-up writes the removed files on one log line per 100 files
- [x] README and design doc
- [ ] Owner check and merge

## Walkthrough

The first real clean-up wrote its list of removed files as one log entry over several lines, and only the first line was kept. The list is now written as JSON arrays of at most 100 files, one per line, with the number of files in front: a collector that keeps one line per entry keeps the whole list, and no line reaches the 16 KiB at which the log driver splits it (review of #928).

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-09 | **Fix/Recording (Story 7.1.14, #753)**: one-line log of removed files. (estimate) | 0.5 |
