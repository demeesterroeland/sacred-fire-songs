# Story 7.1.14, #753 (follow-up): removed files on one log line

## Tasks

- [x] The recording clean-up writes the removed files of each part of 1000 on one log line
- [x] README and design doc
- [ ] Owner check and merge

## Walkthrough

The first real clean-up wrote its list of removed files as one log entry over several lines, and only the first line was kept. The list is now one JSON array on a single line, with the number of files in front, so the whole list survives a log collector that keeps one line per entry.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-09 | **Fix/Recording (Story 7.1.14, #753)**: one-line log of removed files. (estimate) | 0.5 |
