#!/usr/bin/env node
/**
 * Change classifier for smart CI gating (Chore 12.1.3, #934).
 *
 * Decides whether the heavy steps of the required jobs db, build and e2e (and the develop image
 * build in docker.yml) run. The jobs themselves always run and always report their check, so a
 * required check never stays Pending; only their heavy steps are guarded by the output `heavy`.
 *
 * It fails closed: every doubt means a full run (`heavy=true`).
 * - Only the event the workflow names in `skipOn` may skip (`pull_request` in ci.yml and e2e.yml,
 *   `push` to develop in docker.yml); push, schedule, dispatch and every other event run in full.
 * - A draft pull request skips the heavy steps. The workflow then reports the job under another
 *   check name than the required one, so a draft can never satisfy the required check.
 * - Otherwise only a change whose files are known and are all documentation skips.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Markdown under these folders can ship with the app or be read by the database: never documentation. */
const RUNTIME_DIRS = ['app/', 'lib/', 'components/', 'context/', 'hooks/', 'public/', 'messages/', 'supabase/'];

/** Files under docs/ that are not documentation: generated from the migrations, or read by supabase/config.toml and the app. */
const DOCS_NOT_DOCUMENTATION = ['docs/design/db-schema.sql', 'docs/design/emails/'];

/** The pipeline itself: a change here, even to Markdown, always runs everything (#934 review). */
const PIPELINE_DIRS = ['.github/', 'scripts/cicd/'];

const startsWithAny = (file, prefixes) => prefixes.some((prefix) => (prefix.endsWith('/') ? file.startsWith(prefix) : file === prefix));

/**
 * Documentation: anything under docs/ except the generated schema reference and the e-mail templates,
 * and any Markdown file outside the folders of the app, the database and the pipeline.
 */
export function isDocsFile(file) {
  if (typeof file !== 'string' || file === '') return false;
  if (startsWithAny(file, PIPELINE_DIRS)) return false;
  if (startsWithAny(file, DOCS_NOT_DOCUMENTATION)) return false;
  if (file.startsWith('docs/')) return true;
  return file.endsWith('.md') && !startsWithAny(file, RUNTIME_DIRS);
}

const DB_PATHS = ['supabase/', 'scripts/db/', ...DOCS_NOT_DOCUMENTATION];
const APP_PATHS = [
  ...RUNTIME_DIRS.filter((dir) => dir !== 'supabase/'),
  'proxy.ts',
  'types.ts',
  'next.config.ts',
  'package.json',
  'package-lock.json',
  'Dockerfile',
  'Dockerfile.migrator',
  'tsconfig.json',
  'postcss.config.mjs',
];
const WORKFLOW_PATHS = PIPELINE_DIRS;

/** What a list of changed files touches. Informational, except `docsOnly`, which drives the decision. */
export function scopeOf(files) {
  const list = Array.isArray(files) ? files : [];
  return {
    docsOnly: list.length > 0 && list.every(isDocsFile),
    touchesDb: list.some((file) => startsWithAny(file, DB_PATHS)),
    touchesApp: list.some((file) => startsWithAny(file, APP_PATHS)),
    touchesWorkflows: list.some((file) => startsWithAny(file, WORKFLOW_PATHS)),
  };
}

/** The events a workflow may name in `skipOn`; anything else never skips. */
const SKIPPABLE = new Set(['pull_request', 'push']);

/**
 * @param {{ event?: string, draft?: boolean, files?: string[] | null, skipOn?: string }} input
 * @returns {{ heavy: boolean, reason: 'draft' | 'docs-only' | 'code' | 'unknown-diff' | 'event', scope: ReturnType<typeof scopeOf> }}
 */
export function decide({ event, draft, files, skipOn }) {
  const scope = scopeOf(files);
  if (!SKIPPABLE.has(skipOn) || event !== skipOn) return { heavy: true, reason: 'event', scope };
  if (event === 'pull_request' && draft === true) return { heavy: false, reason: 'draft', scope };
  if (!Array.isArray(files) || files.length === 0) return { heavy: true, reason: 'unknown-diff', scope };
  if (scope.docsOnly) return { heavy: false, reason: 'docs-only', scope };
  return { heavy: true, reason: 'code', scope };
}

const isSha = (value) => typeof value === 'string' && /^([0-9a-f]{40}|[0-9a-f]{64})$/.test(value) && !/^0+$/.test(value);

/**
 * The files the checked-out commit changes, or `null` when that is not known for sure.
 * - pull_request: HEAD is the merge commit GitHub checks out (refs/pull/N/merge). Its first parent is
 *   the base, its second the head of the pull request, which must be `prHeadSha`. The files are what
 *   merging would change on the base.
 * - push: the first parent of HEAD must be `before`, the previous tip, so one commit was pushed
 *   (a squash or a merge commit); the files are its changes against that tip.
 * Needs the parents in the clone (actions/checkout `fetch-depth: 2`); a shallow clone without them,
 * a missing sha, any other event or any git error gives `null`. Renames count on both sides.
 */
export function changedFiles({ cwd, event, prHeadSha, before }) {
  try {
    const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
    const [, ...parents] = git('rev-list', '--parents', '-n', '1', 'HEAD').trim().split(' ');
    if (event === 'pull_request') {
      if (parents.length !== 2 || !isSha(prHeadSha) || parents[1] !== prHeadSha) return null;
    } else if (event === 'push') {
      if (parents.length < 1 || !isSha(before) || parents[0] !== before) return null;
    } else {
      return null;
    }
    // The parents of a shallow commit are listed but may be missing: the diff then fails (caught).
    const output = git('diff', '--no-ext-diff', '--no-renames', '--name-only', '-z', parents[0], 'HEAD');
    return output.split('\0').filter(Boolean);
  } catch {
    return null;
  }
}

/** Reads the event from the environment, decides, and writes the step outputs. */
export function run({ env = process.env, cwd = process.cwd() } = {}) {
  const event = env.EVENT_NAME ?? '';
  const draft = env.PR_DRAFT === 'true';
  const files = changedFiles({ cwd, event, prHeadSha: env.PR_HEAD_SHA, before: env.PUSH_BEFORE });
  const decision = decide({ event, draft, files, skipOn: env.SCOPE_SKIP_ON });
  const { scope } = decision;
  const outputs = {
    heavy: decision.heavy,
    reason: decision.reason,
    docs_only: scope.docsOnly,
    touches_db: scope.touchesDb,
    touches_app: scope.touchesApp,
    touches_workflows: scope.touchesWorkflows,
  };
  const lines = Object.entries(outputs).map(([key, value]) => `${key}=${value}`);
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);

  const message = decision.heavy
    ? `Full run (${decision.reason}): the heavy steps run.`
    : decision.reason === 'draft'
      ? 'Draft pull request: the heavy steps are skipped and this check is not the required one. They run when the pull request is marked ready for review.'
      : 'Documentation only: the heavy steps are skipped; the check still reports.';
  console.log(`${decision.heavy ? '' : '::notice title=Smart CI gating::'}${message}`);
  console.log(`Changed files: ${files === null ? 'unknown' : files.length}`);
  for (const line of lines) console.log(line);
  if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `### Change scope\n\n${message}\n\n\`${lines.join(' ')}\`\n`);
  return decision;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run();
