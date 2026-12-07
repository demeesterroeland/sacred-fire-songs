# #863: isolation guard covers PowerShell and GitHub tools

## Tasks

- [x] Failing bats tests first, one behaviour at a time
- [x] Hook checks PowerShell, GitHub MCP tools and text files named by `gh` or `git`
- [x] Hook blocks when `python3`, the denylist or the shell does not work
- [x] Live check in a Claude Code session on Linux
- [x] Live check in a Claude Code session on Windows; its findings fixed (other checkouts, full program paths, text files the guard cannot read)
- [ ] CI green, owner review and merge

## Walkthrough

The isolation guard only ran for Write, Edit and Bash, and a hook that could not start let the call through. On Windows that meant PowerShell commands were never checked, and a session that did not find Git Bash skipped the guard without a message. The matcher in `.claude/settings.json` now covers every tool that can publish text, `shell: "bash"` and `onFailure: "block"` make a hook that cannot run block the call, and the script exits 2 on its own failures. The tests use their own denylist, so the real one is never read.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Chore/Security (#863)**: isolation guard coverage, tests, live check. (estimate) | 1.5 |
