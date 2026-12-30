#!/usr/bin/env bash
#
# isolation-guard.sh — keep private deployment details out of this public repo.
#
# The list of forbidden patterns is NOT part of this repository (it would leak
# the very names it protects). It is read from $SFS_DENYLIST, default
# ~/.config/sfs/denylist: one extended regex per line, '#' comments allowed.
#
# Usage:
#   isolation-guard.sh --staged          # pre-commit: scan the staged diff
#   isolation-guard.sh --tree            # scan every tracked text file
#   isolation-guard.sh --claude-hook     # Claude Code PreToolUse hook (JSON on stdin)
#   isolation-guard.sh FILE...           # scan the given files
#
# Exit 0 = clean, 1 = match found, 2 = denylist missing (fail closed).
set -euo pipefail

DENYLIST="${SFS_DENYLIST:-$HOME/.config/sfs/denylist}"

if [[ ! -r "$DENYLIST" ]]; then
  echo "isolation-guard: denylist not found at $DENYLIST (set SFS_DENYLIST). Refusing to continue." >&2
  exit 2
fi

# Build one alternation from the non-comment, non-empty lines.
PATTERN="$(grep -vE '^\s*(#|$)' "$DENYLIST" | paste -sd'|' -)"
if [[ -z "$PATTERN" ]]; then
  echo "isolation-guard: denylist is empty. Refusing to continue." >&2
  exit 2
fi

# grep exits 1 for "no match" and 2 for a pattern it cannot read.
grep -qE -- "$PATTERN" /dev/null 2>/dev/null || [[ $? -eq 1 ]] || {
  echo "isolation-guard: denylist is not a valid extended regex. Refusing to continue." >&2
  exit 2
}

report() {
  # $1 = label, stdin = text to scan. Prints matches with the matched text masked.
  local label="$1" hits
  hits="$(grep -nIiE -- "$PATTERN" || true)"
  if [[ -n "$hits" ]]; then
    echo "isolation-guard: private deployment reference in $label:" >&2
    echo "$hits" | sed -E "s/($PATTERN)/<redacted>/Ig" | head -20 >&2
    return 1
  fi
}

case "${1:-}" in
  --staged)
    # No added lines (message-only amend, deletion-only commit) is clean, not
    # an error: grep exits 1 on no match, which pipefail would propagate.
    git diff --cached -U0 --diff-filter=ACMR -- . ':!package-lock.json' \
      | { grep -E '^\+[^+]' || true; } | report "staged changes" ;;
  --tree)
    status=0
    while IFS= read -r -d '' f; do
      [[ "$f" == package-lock.json ]] && continue
      grep -Iq . "$f" 2>/dev/null || continue   # skip binary / empty
      report "$f" < "$f" || status=1
    done < <(git ls-files -z)
    exit $status ;;
  --claude-hook)
    # Claude Code passes the tool call as JSON on stdin. Only scan what would
    # end up in this public repo:
    #  - Write/Edit/MultiEdit: the NEW text, and only for files inside the repo
    #    (removing a forbidden term must stay possible; other repos are not ours)
    #  - Bash/PowerShell: only outward actions (commit, PR, issue, release, API)
    #    and the text files they name - files written through the shell are
    #    caught by pre-commit and CI.
    #  - MCP tools (the settings matcher picks the GitHub and T3 Code ones): all
    #    text in the call, except for read-only tools.
    # Any failure must exit 2: every other code lets the tool call through.
    # -X utf8: Windows would otherwise fail on characters outside its code page.
    if ! text="$(REPO_ROOT="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel)}" python3 -X utf8 -I -c '
import json, os, re, sys
call = json.load(sys.stdin)
tool, d = call.get("tool_name", ""), call.get("tool_input", {})
root = os.path.realpath(os.environ["REPO_ROOT"])
def in_project(path):
    # This project, or another checkout of it (worktree, clone): it has this script.
    while path != os.path.dirname(path):
        path = os.path.dirname(path)
        if path == root or os.path.exists(os.path.join(path, "scripts", "dev", "isolation-guard.sh")):
            return True
    return False
if tool in ("Write", "Edit", "MultiEdit"):
    if not in_project(os.path.realpath(d.get("file_path", ""))):
        sys.exit(0)
    parts = [d.get("content", ""), d.get("new_string", "")]
    parts += [e.get("new_string", "") for e in d.get("edits", []) or []]
    print("\n".join(p for p in parts if p))
elif tool in ("Bash", "PowerShell"):
    cmd = d.get("command", "")
    # Options between the program and its subcommand; stops at a separator outside quotes.
    options = r"""(?:\.exe)?["\x27]?\s(?:"[^"]*"|\x27[^\x27]*\x27|[\\`]\r?\n|[^;&|\n"\x27])*?"""
    outward = [
        r"\bgit" + options + r"\b(?:commit|tag|push)\b",
        r"\bgh" + options + r"\b(?:pr|issue|release|api|repo|secret|variable|gist|label|project)\b",
        r"\bapi\.github\.com\b",
    ]
    if any(re.search(p, cmd, re.I) for p in outward):
        print(cmd)
        # Text that gh or git reads from a file: one "\\x1f<path>" line per file,
        # opened by bash because Windows Python cannot read Git Bash paths.
        # Heredocs and here-strings are text, not options: drop them first.
        bare = re.sub(r"""(<<-?\s*["\x27]?(\w+)["\x27]?[^\n]*)\n.*?^\s*\2\b""", r"\1", cmd, flags=re.S | re.M)
        bare = re.sub(r"""@(["\x27])\r?\n.*?\n\1@""", "", bare, flags=re.S)
        value = r"""((?:"[^"]*"|\x27[^\x27]*\x27|\\[ ]|[^\s;&|"\x27)])+)"""
        sources = [
            r"(?:^|\s)(?:--body-file|--notes-file|--input|--file|--field|-[a-z]*F)[=\s]*" + value,
            r"\$\(\s*(?:cat\s+|<\s*)(?!<)" + value,
            r"(?i:\bGet-Content)\s+(?:-(?:Raw|Path|LiteralPath)\s+)*" + value,
        ]
        for match in (m for source in sources for m in re.finditer(source, bare)):
            before = re.split(r"[;&|\n(]", bare[: match.start()])[-1]
            if re.match(r"\s*(?:git\s+grep|[gm]?awk|[ef]?grep|rg|tail|ls)\b", before):
                continue  # their -F has another meaning
            path = re.sub(r"""["\x27]""", "", match.group(1)).replace("\\ ", " ")
            field = re.match(r"[\w\[\].-]+=(@?)", path)
            if field and not field.group(1):
                continue  # gh api -F key=value: the text is in the command
            path = path[field.end():] if field else path
            written_here = "<<" in bare and (path == "-" or re.search(r">\s*[\"\x27]?" + re.escape(path), bare))
            if not written_here:
                print("\x1f" + re.sub(r"^~(?=/)", lambda _: os.environ.get("HOME", "~"), path))
elif tool.startswith("mcp__") and not re.match(r"(get|list|search)_", tool.split("__")[-1]):
    def strings(value):
        if isinstance(value, str):
            yield value
        elif isinstance(value, (list, dict)):
            for item in value.values() if isinstance(value, dict) else value:
                yield from strings(item)
    print("\n".join(strings(d)))
')"; then
      echo "isolation-guard: could not read the tool call; is python3 a working Python? Refusing to continue." >&2
      exit 2
    fi
    while IFS= read -r line; do
      [[ "$line" == $'\x1f'* ]] || continue
      file="${line#$'\x1f'}"; file="${file%$'\r'}"
      if [[ ! -f "$file" || ! -r "$file" ]]; then
        echo "isolation-guard: cannot read the text file this command publishes. Write the file first, then pass its full path (no variables, no pipe)." >&2
        exit 2
      fi
      text+=$'\n'"$(tr -d '\0' < "$file")"
    done <<< "$text"
    # exit 2 makes Claude Code block the tool call and show stderr to the model
    if ! printf '%s\n' "$text" | report "Claude tool input"; then
      echo "Blocked by isolation-guard: this repo is public; put deployment details in the private infra repo." >&2
      exit 2
    fi ;;
  "")
    echo "usage: $0 --staged | --tree | --claude-hook | FILE..." >&2; exit 2 ;;
  *)
    status=0
    for f in "$@"; do report "$f" < "$f" || status=1; done
    exit $status ;;
esac
