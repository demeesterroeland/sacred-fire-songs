#!/usr/bin/env node
/**
 * Warning-only TDD trail check (AGENTS.md "Red → green commits").
 *
 * A pull request that touches application code (app/, lib/, components/, supabase/)
 * should show the TDD cycle in its commits: a `test(<scope>): red – …` commit
 * BEFORE the first `<type>(<scope>): green – …` commit. This check never fails
 * the job: it prints a `::warning::` annotation and a step-summary line.
 *
 * Skipped (no warning): Dependabot, Release Please and main → develop back-merge heads,
 * PRs that touch no application code, and PRs whose body has a `TDD: exempt – <reason>` line.
 *
 * Used by .github/workflows/pr-lint.yml (CLI below) and tested by
 * testing/contracts/vitest/ci/tddTrail.test.ts and testing/bdd/features/cicd/gitflow-cicd.feature.
 *
 * CLI: PR_HEAD=… PR_BODY=… PR_NUMBER=… GITHUB_REPOSITORY=… GH_TOKEN=… node scripts/cicd/lib/tddTrail.mjs
 *      always exits 0. File names and commit subjects come from `gh api`.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const CODE_PATHS = ['app/', 'lib/', 'components/', 'supabase/'];

const SKIPPED_HEADS = [(head) => head.startsWith('dependabot/'), (head) => head.startsWith('release-please--'), (head) => head === 'main'];

const DASH = '[-–—]';
const RED_RE = new RegExp(`^test(\\([^)]*\\))?!?: red ${DASH} \\S`);
const GREEN_RE = new RegExp(`^(?!test[(:!])[a-z]+(\\([^)]*\\))?!?: green ${DASH} \\S`);
// "TDD: exempt" must be followed by a reason on the same line.
const EXEMPT_RE = /^[ \t]*TDD:[ \t]*exempt\b[ \t–—:-]*\S/im;

export function isRedCommit(subject) {
  return RED_RE.test(subject ?? '');
}

export function isGreenCommit(subject) {
  return GREEN_RE.test(subject ?? '');
}

export function isExempt(body) {
  return EXEMPT_RE.test(body ?? '');
}

export function touchesCode(files) {
  return (files ?? []).some((f) => CODE_PATHS.some((p) => f.startsWith(p)));
}

/**
 * @param {{ head?: string, body?: string, files?: string[], commits?: string[] }} pr
 *   `commits` are commit subjects, oldest first.
 * @returns {{ warn: boolean, reason?: string }}
 */
export function checkTddTrail({ head = '', body = '', files = [], commits = [] }) {
  if (SKIPPED_HEADS.some((skipped) => skipped(head))) return { warn: false };
  if (!touchesCode(files)) return { warn: false };
  if (isExempt(body)) return { warn: false };

  const red = commits.findIndex(isRedCommit);
  const green = commits.findIndex(isGreenCommit);
  if (red === -1) {
    return {
      warn: true,
      reason:
        'This PR touches application code but has no `test(<scope>): red – …` commit. ' +
        'Commit a failing test first, then `feat|fix(<scope>): green – …` (see "Red → green commits" in AGENTS.md), ' +
        'or add a `TDD: exempt – <reason>` line to the PR description.',
    };
  }
  if (green !== -1 && green < red) {
    return {
      warn: true,
      reason:
        'The first `green – …` commit comes before the first `test(<scope>): red – …` commit. ' +
        'The red test commit must come before the code that makes it pass (see "Red → green commits" in AGENTS.md).',
    };
  }
  return { warn: false };
}

function ghLines(args, jq) {
  const out = execFileSync('gh', ['api', '--paginate', ...args, '--jq', jq], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return out.split('\n').filter(Boolean);
}

function report(lines, annotation) {
  console.log(lines.join('\n'));
  if (annotation) console.log(`::warning title=TDD trail::${annotation.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
}

function main() {
  const { PR_HEAD = '', PR_BODY = '', PR_NUMBER = '', GITHUB_REPOSITORY = '' } = process.env;
  try {
    if (!PR_NUMBER || !GITHUB_REPOSITORY) throw new Error('PR_NUMBER and GITHUB_REPOSITORY are required');
    const pull = `repos/${GITHUB_REPOSITORY}/pulls/${PR_NUMBER}`;
    const files = ghLines([`${pull}/files`], '.[].filename');
    const commits = ghLines([`${pull}/commits`], '.[].commit.message | split("\\n")[0]');
    const result = checkTddTrail({ head: PR_HEAD, body: PR_BODY, files, commits });
    if (result.warn) report([`⚠️ TDD trail: ${result.reason}`], result.reason);
    else report(['✅ TDD trail: nothing to warn about (red → green trail present, exempt, or no application code touched).']);
  } catch (error) {
    // Never fail the job: a broken check must not block a PR.
    const message = `TDD trail check could not run: ${(error instanceof Error ? error.message : String(error)).split('\n')[0]}`;
    report([`⚠️ ${message}`], message);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
