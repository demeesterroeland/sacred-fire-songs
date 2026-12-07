#!/usr/bin/env bats
# Contract tests for scripts/dev/isolation-guard.sh --staged (pre-commit).
# Each test runs in a throw-away repository with its own denylist, so the
# real denylist is never needed or read.
# Run with: npm run test:scripts

setup() {
  SCRIPT="$BATS_TEST_DIRNAME/../../../scripts/dev/isolation-guard.sh"
  TMP="$(mktemp -d)"
  export GIT_AUTHOR_NAME="bats" GIT_AUTHOR_EMAIL="bats@example.invalid"
  export GIT_COMMITTER_NAME="bats" GIT_COMMITTER_EMAIL="bats@example.invalid"
  export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1

  printf '# test denylist\nforbidden-example-host\n' > "$TMP/denylist"
  export SFS_DENYLIST="$TMP/denylist"

  git init -q "$TMP/repo"
  cd "$TMP/repo" || return 1
  printf 'line one\nline two\n' > notes.txt
  git add notes.txt
  git commit -q -m "chore: initial"
}

teardown() {
  rm -rf "$TMP"
}

@test "nothing staged is clean (message-only amend)" {
  run bash "$SCRIPT" --staged
  [ "$status" -eq 0 ]
}

@test "deletion-only change is clean" {
  printf 'line one\n' > notes.txt
  git add notes.txt
  run bash "$SCRIPT" --staged
  [ "$status" -eq 0 ]
}

@test "added clean line passes" {
  printf 'line three\n' >> notes.txt
  git add notes.txt
  run bash "$SCRIPT" --staged
  [ "$status" -eq 0 ]
}

@test "added denylisted line is blocked and redacted" {
  printf 'deploy to forbidden-example-host now\n' >> notes.txt
  git add notes.txt
  run bash "$SCRIPT" --staged
  [ "$status" -eq 1 ]
  [[ "$output" == *"<redacted>"* ]]
  [[ "$output" != *"forbidden-example-host"* ]]
}

@test "missing denylist fails closed" {
  export SFS_DENYLIST="$TMP/does-not-exist"
  run bash "$SCRIPT" --staged
  [ "$status" -eq 2 ]
}

# --- Claude Code hook (--claude-hook) ---------------------------------------

# Feed a PreToolUse call to the hook: $1 = tool name, $2 = tool_input as JSON.
hook() {
  printf '{"tool_name":"%s","cwd":"%s","tool_input":%s}' "$1" "$PWD" "$2" > "$TMP/call.json"
  run bash "$SCRIPT" --claude-hook < "$TMP/call.json"
}

# Exit 2 is the only code that blocks a tool call; the term itself stays hidden.
blocked() {
  [ "$status" -eq 2 ] &&
    [[ "$output" == *"Blocked by isolation-guard"* ]] &&
    [[ "$output" != *"forbidden-example-host"* ]]
}

@test "hook: PR text from the PowerShell tool is blocked" {
  hook PowerShell '{"command":"gh pr create --title x --body \"tested on forbidden-example-host\""}'
  blocked
}

@test "hook: text sent through a GitHub MCP tool is blocked" {
  hook mcp__github__create_issue '{"title":"x","labels":["a"],"body":"see forbidden-example-host"}'
  blocked
}

@test "hook: file contents pushed through a GitHub MCP tool are blocked" {
  hook mcp__plugin_github_github__push_files '{"message":"x","files":[{"path":"a.md","content":"forbidden-example-host"}]}'
  blocked
}

@test "hook: read-only GitHub MCP tools pass" {
  hook mcp__github__search_code '{"q":"forbidden-example-host"}'
  [ "$status" -eq 0 ]
}

@test "hook: options between gh or git and the subcommand do not hide it" {
  hook Bash '{"command":"gh -R owner/repo pr comment 1 --body forbidden-example-host"}'
  blocked
  hook Bash '{"command":"git -C some/worktree tag -a v1 -m forbidden-example-host"}'
  blocked
  hook PowerShell '{"command":"& gh.exe issue create --body forbidden-example-host"}'
  blocked
}

@test "hook: commands that publish nothing pass" {
  hook Bash '{"command":"curl https://forbidden-example-host/"}'
  [ "$status" -eq 0 ]
}

@test "hook: a python3 that does not work blocks instead of letting the call through" {
  mkdir "$TMP/bin"
  printf '#!/bin/sh\nexit 49\n' > "$TMP/bin/python3"
  chmod +x "$TMP/bin/python3"
  PATH="$TMP/bin:$PATH" hook Bash '{"command":"git commit -m x"}'
  [ "$status" -eq 2 ]
  [[ "$output" == *"python3"* ]]
}

@test "a denylist that is not a valid regex fails closed" {
  printf 'broken(\n' > "$SFS_DENYLIST"
  printf 'line three\n' >> notes.txt
  git add notes.txt
  run bash "$SCRIPT" --staged
  [ "$status" -eq 2 ]
  hook Bash '{"command":"git commit -m x"}'
  [ "$status" -eq 2 ]
}

@test "hook: PR text in a file outside the repo is blocked" {
  printf 'tested on forbidden-example-host\n' > "$TMP/pr body.md"
  hook Bash "{\"command\":\"gh pr create --title x --body-file '$TMP/pr body.md'\"}"
  blocked
  hook PowerShell "{\"command\":\"gh issue comment 1 -F \\\"$TMP/pr body.md\\\"\"}"
  blocked
}

@test "hook: an API field or input read from a file is blocked" {
  printf 'forbidden-example-host\n' > "$TMP/body.md"
  hook Bash "{\"command\":\"gh api repos/o/r/issues -F body=@$TMP/body.md\"}"
  blocked
  hook Bash "{\"command\":\"gh api repos/o/r/issues --input=$TMP/body.md\"}"
  blocked
}

@test "hook: a clean text file passes" {
  printf 'all good\n' > "$TMP/body.md"
  hook Bash "{\"command\":\"gh pr create --body-file $TMP/body.md\"}"
  [ "$status" -eq 0 ]
}

@test "hook: a file in the project is checked after the session moved to another folder" {
  export CLAUDE_PROJECT_DIR="$TMP/repo"
  mkdir "$TMP/elsewhere"
  cd "$TMP/elsewhere"
  hook Write "{\"file_path\":\"$TMP/repo/a.md\",\"content\":\"forbidden-example-host\"}"
  blocked
  hook Write "{\"file_path\":\"$TMP/elsewhere/a.md\",\"content\":\"forbidden-example-host\"}"
  [ "$status" -eq 0 ]
}

# --- Wiring in .claude/settings.json ----------------------------------------

# Print the settings entry of this hook; $1 = JavaScript expression on
# `group` (matcher + hooks) and `hook` (the command entry).
settings() {
  node -e '
    const s = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
    const group = s.hooks.PreToolUse.find((g) => g.hooks.some((h) => h.command.includes("isolation-guard.sh")));
    const hook = group.hooks.find((h) => h.command.includes("isolation-guard.sh"));
    // A matcher with only these characters is a list of exact names, otherwise an unanchored regex.
    const matches = (tool) => /^[\w\-\s,|]*$/.test(group.matcher)
      ? group.matcher.split(/[|,]/).includes(tool) : new RegExp(group.matcher).test(tool);
    console.log(eval(process.argv[2]));
  ' "$BATS_TEST_DIRNAME/../../../.claude/settings.json" "$1"
}

@test "settings: the hook runs for every tool that can publish text" {
  local tool
  for tool in Write Edit Bash PowerShell mcp__github__create_issue \
    mcp__plugin_github_github__add_issue_comment mcp__t3-code__pull_request_create \
    mcp__t3-code__pull_request_update mcp__t3-code__pull_request_respond \
    mcp__t3-code__pull_request_review mcp__t3-code__pull_request_merge \
    mcp__t3-code__create_issue mcp__t3-code__comment_on_issue; do
    [ "$(settings "matches('$tool')")" = true ] || { echo "not matched: $tool"; return 1; }
  done
  for tool in Read TodoWrite mcp__t3-code__t3_thread_send mcp__t3-code__link_pull_request; do
    [ "$(settings "matches('$tool')")" = false ] || { echo "matched: $tool"; return 1; }
  done
}

@test "settings: a hook that cannot run blocks, and it never falls back to PowerShell" {
  [ "$(settings 'hook.onFailure')" = block ]
  [ "$(settings 'hook.shell')" = bash ]
  [[ "$(settings 'hook.command')" == *'CLAUDE_PROJECT_DIR'* ]]
}

# --- Follow-up of the live test on Windows ----------------------------------

@test "hook: a file in another checkout of this project is checked" {
  export CLAUDE_PROJECT_DIR="$TMP/repo"
  mkdir -p "$TMP/other/scripts/dev"
  touch "$TMP/other/scripts/dev/isolation-guard.sh"
  hook Write "{\"file_path\":\"$TMP/other/docs/new/a.md\",\"content\":\"forbidden-example-host\"}"
  blocked
}

@test "hook: gh and git are recognised however they are called" {
  local cmd
  for cmd in \
    '& \"C:\\\\Program Files\\\\GitHub CLI\\\\gh.exe\" pr create --body \"forbidden-example-host\"' \
    'Git commit -m forbidden-example-host' \
    'git -c user.name=\"A & B\" commit -m forbidden-example-host' \
    'gh \\\n  pr create --body forbidden-example-host' \
    'gh gist create -d forbidden-example-host' \
    'gh label create forbidden-example-host' \
    'curl https://api.github.com/repos/o/r/issues -d forbidden-example-host'; do
    hook PowerShell "{\"command\":\"$cmd\"}"
    blocked || { echo "not blocked: $cmd"; return 1; }
  done
}

@test "hook: a read-only gh or git command next to a private name passes" {
  hook Bash '{"command":"git status; curl https://forbidden-example-host/push"}'
  [ "$status" -eq 0 ]
  hook Bash '{"command":"gh run list && echo forbidden-example-host"}'
  [ "$status" -eq 0 ]
}

@test "hook: every way to name a text file is checked" {
  export HOME="$TMP"
  printf 'forbidden-example-host\n' > "$TMP/my body.md"
  cp "$TMP/my body.md" "$TMP/body.md"
  local cmd
  for cmd in \
    'gh pr create --body-file ~/body.md' \
    "gh pr create -F$TMP/body.md" \
    "git commit -aF $TMP/body.md" \
    "gh api repos/o/r/issues -F body=@\\\"$TMP/my body.md\\\"" \
    "gh pr create --body-file $TMP/my\\\\ body.md" \
    "gh pr create --body \\\"\$(cat $TMP/body.md)\\\"" \
    "gh pr create --body (Get-Content -Raw $TMP/body.md)" \
    "gh pr create --body (Get-Content $TMP/body.md -Raw)"; do
    hook Bash "{\"command\":\"$cmd\"}"
    blocked || { echo "not blocked: $cmd"; return 1; }
  done
}

@test "hook: text the guard cannot read is blocked with a way out" {
  local cmd
  for cmd in \
    'gh pr create --body-file missing.md' \
    'gh pr create --body-file \"$env:TEMP/body.md\"' \
    'cat body.md | gh pr create --body-file -'; do
    hook Bash "{\"command\":\"$cmd\"}"
    [ "$status" -eq 2 ] || { echo "not blocked: $cmd"; return 1; }
    [[ "$output" == *"full path"* ]]
  done
}

@test "hook: text written out in the command itself passes when clean" {
  local cmd
  for cmd in \
    'gh pr create --body \"$(cat <<EOF\nuse --body-file notes.md\nEOF\n)\"' \
    'gh pr create --body-file - <<EOF\nall good\nEOF' \
    'cat > new.md <<EOF\nall good\nEOF\ngh pr create --body-file new.md' \
    'gh api -X PATCH repos/o/r/issues/1 -F state=closed -F draft=true'; do
    hook Bash "{\"command\":\"$cmd\"}"
    [ "$status" -eq 0 ] || { echo "blocked: $cmd: $output"; return 1; }
  done
  hook Bash '{"command":"gh pr create --body-file - <<EOF\nforbidden-example-host\nEOF"}'
  blocked
}

@test "hook: -F of another program in the same command is not a text file" {
  local cmd
  for cmd in \
    "gh pr list | awk -F'\\\\t' '{print \$1}'" \
    'git push && tail -F server.log' \
    'gh pr view 1 | grep -vF draft' \
    'gh issue list; git grep -F draft'; do
    hook Bash "{\"command\":\"$cmd\"}"
    [ "$status" -eq 0 ] || { echo "blocked: $cmd: $output"; return 1; }
  done
}
