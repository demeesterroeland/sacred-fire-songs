@AGENTS.md

# Claude Code specifics

`AGENTS.md` (imported above) is the canonical instruction file for all agents. Put shared rules there, not here.

- The isolation guard runs as a `PreToolUse` hook (`.claude/settings.json`) on Write/Edit inside this repo, on outward Bash and PowerShell commands (commit, push, `gh pr/issue/release/api`, including a `--body-file`: write the file first and pass its full path, without variables or pipes) and on MCP tools that write to GitHub. It also blocks when it cannot run (no working `python3`, Git Bash not found on Windows: set `CLAUDE_CODE_GIT_BASH_PATH`). If it blocks, do not work around it.
- `scripts/dev/ops-guard.sh` runs as a second `PreToolUse` hook on Bash: server commands (`ssh`, `scp`, remote `rsync`/`docker`) get a confirmation prompt (#630). If the user declines, run the work from the private infra repo session.
- Run `/sync-artifacts` at the end of a session (before creating a PR or merging): it writes one new `docs/logbook/sessions/…` file and never edits the generated `master-*.md` files.
- Use `/update-doc-changelog` when modifying a versioned `docs/**` file (writes a changelog fragment, never a version bump), `/update-schema` after a migration.

## Available Custom Commands

| Command | Description |
| :--- | :--- |
| `/senior-architect` | Staff-level security, performance, and architecture audit |
| `/code-review` | Rigorous PR / codebase code review |
| `/security-scan` | Run automated vulnerability and secret scan |
| `/tutor` | Teaching-assistant mode (explains, doesn't code for you) |
| `/create-issue` | Create a structured GitHub issue with Gherkin criteria |
| `/start-story` | Start a user story: branch, UX check, and plan |
| `/sync-artifacts` | Write the session's logbook fragment `docs/logbook/sessions/…` |
| `/audit` | Full consistency audit of all docs against the codebase |
| `/update-doc-changelog` | Write a changelog fragment for a doc file (no version bump) |
| `/update-schema` | Sync `docs/design/db-schema.sql` with latest Supabase migrations |
