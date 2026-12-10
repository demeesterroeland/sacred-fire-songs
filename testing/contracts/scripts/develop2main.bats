#!/usr/bin/env bats
# Contract tests for scripts/cicd/develop2main.sh (Epic 5.1, Story 5.1.8).
# The script cds to its own repository root, so each test runs a copy of it
# inside a throw-away repository with a stubbed `gh` that logs every call.
# Run with: npm run test:scripts

setup() {
  TMP="$(mktemp -d)"
  export GIT_AUTHOR_NAME="bats" GIT_AUTHOR_EMAIL="bats@example.invalid"
  export GIT_COMMITTER_NAME="bats" GIT_COMMITTER_EMAIL="bats@example.invalid"
  export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1

  git init -q --bare -b main "$TMP/origin.git"
  git clone -q "$TMP/origin.git" "$TMP/repo" 2>/dev/null
  mkdir -p "$TMP/repo/scripts/cicd"
  cp "$BATS_TEST_DIRNAME/../../../scripts/cicd/develop2main.sh" "$TMP/repo/scripts/cicd/"
  cd "$TMP/repo" || return 1
  git add -A && git commit -q -m "chore: initial" && git push -q origin HEAD:main
  git push -q origin HEAD:develop
  SCRIPT="$TMP/repo/scripts/cicd/develop2main.sh"

  # gh stub: logs its arguments, answers just enough for the promotion flow.
  mkdir -p "$TMP/bin"
  export GH_LOG="$TMP/gh.log"
  cat > "$TMP/bin/gh" <<'STUB'
#!/usr/bin/env bash
echo "$*" >> "$GH_LOG"
case "$1 $2" in
  "pr list")   echo "" ;;
  "pr create") echo "https://github.com/owner/repo/pull/42" ;;
  "pr view")   echo "42" ;;
  "pr checks")
    # --json: the bucket of the e2e check (gh applies the --jq filter). Not reported for the first
    # $E2E_PENDING_POLLS calls, then $E2E_BUCKET (default pass).
    if [[ "$*" == *--json* ]]; then
      n=$(( $(cat "$GH_LOG.polls" 2>/dev/null || echo 0) + 1 )); echo "$n" > "$GH_LOG.polls"
      [ "$n" -gt "${E2E_PENDING_POLLS:-0}" ] && echo "${E2E_BUCKET:-pass}"
    fi ;;
esac
exit 0
STUB
  chmod +x "$TMP/bin/gh"
  export PATH="$TMP/bin:$PATH"
}

teardown() {
  rm -rf "$TMP"
}

add_develop_commit() {
  git switch -q -C develop origin/develop
  echo "$1" > "$1.txt"
  git add -A && git commit -q -m "feat: $1" && git push -q origin develop
}

@test "refuses to promote when develop has nothing new for main" {
  run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 1 ]
  [[ "$output" == *"Nothing to promote"* ]]
  [ ! -s "$GH_LOG" ]
}

@test "opens the promotion PR from develop into main with a Conventional Commit title" {
  add_develop_commit a
  run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 0 ]
  grep -q -- "pr create --base main --head develop --title chore(release): promote develop to main" "$GH_LOG"
}

@test "merges the promotion PR with a merge commit, never squash, --admin or branch deletion" {
  add_develop_commit a
  run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 0 ]
  grep -q -- "pr checks 42 --watch" "$GH_LOG"
  grep -q -- "pr merge 42 --merge" "$GH_LOG"
  ! grep -qE -- "--squash|--admin|--delete-branch|--auto" "$GH_LOG"
}

# #944: the required check e2e comes from a job that waits for the shards of the whole suite, so GitHub lists it
# only once they finish and `gh pr checks --watch` can return before it has reported.
@test "merges the promotion PR only after the required e2e check passed" {
  add_develop_commit a
  run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 0 ]
  grep -q -- "pr checks 42 --json name,bucket" "$GH_LOG"
  [ "$(grep -n -- "pr checks 42 --json" "$GH_LOG" | head -1 | cut -d: -f1)" -lt "$(grep -n -- "pr merge 42" "$GH_LOG" | cut -d: -f1)" ]
}

@test "waits for an e2e check that has not reported yet" {
  add_develop_commit a
  E2E_PENDING_POLLS=2 E2E_POLL_SECONDS=0 run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 0 ]
  [ "$(grep -c -- "pr checks 42 --json" "$GH_LOG")" -eq 3 ]
  grep -q -- "pr merge 42 --merge" "$GH_LOG"
}

@test "halts the promotion when the required e2e check failed" {
  add_develop_commit a
  E2E_BUCKET=fail run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 1 ]
  [[ "$output" == *"e2e"* ]]
  ! grep -q -- "pr merge" "$GH_LOG"
}

@test "halts the promotion when the required e2e check never reports" {
  add_develop_commit a
  E2E_PENDING_POLLS=1000 E2E_POLL_SECONDS=0 run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 1 ]
  ! grep -q -- "pr merge" "$GH_LOG"
}

@test "--dry-run calls no gh command and prints the explicit release images" {
  add_develop_commit a
  run bash "$SCRIPT" --dry-run
  [ "$status" -eq 0 ]
  [ ! -s "$GH_LOG" ]
  [[ "$output" == *"ghcr.io/demeesterroeland/sacred-fire-songs-app:vX.Y.Z"* ]]
  [[ "$output" == *"ghcr.io/demeesterroeland/sacred-fire-songs-migrator:vX.Y.Z"* ]]
  [[ "$output" != *"-app:latest"* && "$output" != *"-migrator:latest"* ]]
}

@test "without --yes the merge waits for an explicit owner confirmation" {
  add_develop_commit a
  run bash "$SCRIPT" --skip-release <<< "no"
  [ "$status" -eq 1 ]
  ! grep -q -- "pr merge" "$GH_LOG"
}

@test "rejects unknown options" {
  run bash "$SCRIPT" --bogus
  [ "$status" -eq 2 ]
}

# ── Docs release check (#670): fragments are released into develop BEFORE the promotion ──────────────────────────

add_docs_tooling_commit() {
  # develop with the docs scripts, a versioned doc and the logbook masters, the way this repository has them
  git switch -q -C develop origin/develop
  mkdir -p scripts/docs docs/design docs/logbook/sessions
  cp -r "$BATS_TEST_DIRNAME/../../../scripts/docs/." scripts/docs/
  printf '# Doc\n\n**Version:** 1.0\n**Date:** Dec 1, 2026\n\n## Changelog\n\n| Version | Date | Description of Changes |\n| ----- | ----- | ----- |\n| **1.0** | Dec 1, 2026 | First. |\n' > docs/design/a.md
  printf '# Tasks\n' > docs/logbook/master-tasks.md
  printf '# Walkthrough\n' > docs/logbook/master-walkthrough.md
  printf '# Time\n\n| Date | A | Effort | Status |\n|--|--|--|--|\n| **Dec 25** | **x** | ~2.0 Hours | ✅ Completed |\n| **Total** | **y** | **~2.0 Hours** | |\n' > docs/logbook/master-timetracking.md
  node scripts/docs/build-logbook.mjs --root . > /dev/null
  git add -A && git commit -q -m "feat: docs tooling" && git push -q origin develop
}

@test "stops before any gh call when changelog fragments are pending on develop" {
  add_docs_tooling_commit
  mkdir -p docs/design/changelog.d
  printf -- '---\nfile: docs/design/a.md\ndate: 2026-12-02\n---\nChange.\n' > docs/design/changelog.d/1-x.md
  git add -A && git commit -q -m "docs: fragment" && git push -q origin develop
  run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 1 ]
  [[ "$output" == *"docs/design/changelog.d/1-x.md"* ]]
  [[ "$output" == *"npm run docs:release"* ]]
  [ ! -s "$GH_LOG" ]
}

@test "stops before any gh call when story fragments are pending on develop (#784)" {
  add_docs_tooling_commit
  mkdir -p docs/logbook/stories.d
  printf -- '---\nstory: 6.1.43\nissue: 770\nepic: 6.1\nstatus: Implemented\ntitle: T\n---\n' > docs/logbook/stories.d/770-x.md
  git add -A && git commit -q -m "docs: story fragment" && git push -q origin develop
  run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 1 ]
  [[ "$output" == *"docs/logbook/stories.d/770-x.md"* ]]
  [[ "$output" == *"npm run docs:release"* ]]
  [ ! -s "$GH_LOG" ]
}

@test "stops when the logbook masters on develop lag behind the session fragments" {
  add_docs_tooling_commit
  printf '# S\n\n## Tasks\n\n- [x] a\n\n## Walkthrough\n\nw\n\n## Time\n\n| Date | Activity | Hours |\n| --- | --- | --- |\n| 2026-12-02 | **W**: x | 1.0 |\n' > docs/logbook/sessions/2026-12-02-1-x.md
  git add -A && git commit -q -m "docs: session" && git push -q origin develop
  run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 1 ]
  [[ "$output" == *"master-tasks.md"* ]]
  [ ! -s "$GH_LOG" ]
}

@test "promotes when fragments are released and the masters are up to date" {
  add_docs_tooling_commit
  run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 0 ]
  grep -q -- "pr create --base main --head develop" "$GH_LOG"
}

@test "--skip-docs-check promotes although fragments are pending" {
  add_docs_tooling_commit
  mkdir -p docs/design/changelog.d
  printf -- '---\nfile: docs/design/a.md\ndate: 2026-12-02\n---\nChange.\n' > docs/design/changelog.d/1-x.md
  git add -A && git commit -q -m "docs: fragment" && git push -q origin develop
  run bash "$SCRIPT" --yes --skip-release --skip-docs-check
  [ "$status" -eq 0 ]
  grep -q -- "pr create --base main --head develop" "$GH_LOG"
}

@test "an older develop without the docs scripts is promoted as before" {
  add_develop_commit a
  run bash "$SCRIPT" --yes --skip-release
  [ "$status" -eq 0 ]
}
