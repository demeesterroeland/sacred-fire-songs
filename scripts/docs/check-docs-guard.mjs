#!/usr/bin/env node
/**
 * Runs the docs guard (scripts/docs/lib/docsGuard.mjs, #670) over the files of a pull request:
 * no edits of the generated logbook masters, no version header edits, a changelog fragment for every versioned
 * docs file that changed.
 *
 * Warning-only (annotation + step summary, exit 0) so a broken check or an in-flight branch never blocks a PR;
 * set DOCS_GUARD_STRICT=1 to turn the errors into a failing job.
 *
 * Env: PR_HEAD, PR_NUMBER, GITHUB_REPOSITORY, GH_TOKEN (CI); DOCS_GUARD_FILES=<json file> replaces the GitHub API
 * (tests); DOCS_GUARD_STRICT=1.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { checkDocsGuard } from './lib/docsGuard.mjs';

const annotate = (level, message) => `::${level} title=Docs fragments::${message.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`;

function loadFiles() {
  if (process.env.DOCS_GUARD_FILES) return JSON.parse(readFileSync(process.env.DOCS_GUARD_FILES, 'utf8'));
  const { PR_NUMBER = '', GITHUB_REPOSITORY = '' } = process.env;
  if (!PR_NUMBER || !GITHUB_REPOSITORY) throw new Error('PR_NUMBER and GITHUB_REPOSITORY are required');
  const out = execFileSync(
    'gh',
    ['api', '--paginate', `repos/${GITHUB_REPOSITORY}/pulls/${PR_NUMBER}/files`, '--jq', '.[] | {filename, status, patch}'],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  return out.split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

/** Does the checked-out file have a `**Version:**` header in its first 40 lines? */
function hasVersionHeader(filename) {
  if (!existsSync(filename)) return false;
  return readFileSync(filename, 'utf8').split('\n').slice(0, 40).some((l) => /^\s*\*\*Version:\*\*\s*\d/.test(l));
}

function report(lines) {
  console.log(lines.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
}

function main() {
  const strict = process.env.DOCS_GUARD_STRICT === '1';
  try {
    const files = loadFiles().map((f) => (f.versioned === undefined && (f.status === 'modified' || f.status === 'renamed') ? { ...f, versioned: hasVersionHeader(f.filename) } : f));
    const result = checkDocsGuard({ head: process.env.PR_HEAD ?? '', files });
    const lines = [];
    for (const e of result.errors) {
      lines.push(annotate(strict ? 'error' : 'warning', e), `⚠️ ${e}`);
    }
    for (const w of result.warnings) lines.push(annotate('warning', w), `⚠️ ${w}`);
    if (lines.length === 0) lines.push('✅ Docs fragments: no generated master or version header edited, changelog fragments present.');
    report(lines);
    if (strict && !result.ok) process.exit(1);
  } catch (error) {
    // Never fail the job: a broken check must not block a PR.
    const message = `Docs fragments check could not run: ${(error instanceof Error ? error.message : String(error)).split('\n')[0]}`;
    report([annotate('warning', message), `⚠️ ${message}`]);
  }
}

main();
