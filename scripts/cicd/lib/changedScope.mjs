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

/** Markdown under these folders can ship with the app or be read by the database: never documentation. */
const RUNTIME_DIRS = ['app/', 'lib/', 'components/', 'context/', 'hooks/', 'public/', 'messages/', 'supabase/'];

/** Files under docs/ that are not documentation: generated from the migrations, or read by supabase/config.toml and the app. */
const DOCS_NOT_DOCUMENTATION = ['docs/design/db-schema.sql', 'docs/design/emails/'];

const startsWithAny = (file, prefixes) => prefixes.some((prefix) => (prefix.endsWith('/') ? file.startsWith(prefix) : file === prefix));

/**
 * Documentation: anything under docs/ except the generated schema reference and the e-mail templates,
 * and any Markdown file outside the folders of the app and the database.
 */
export function isDocsFile(file) {
  if (typeof file !== 'string' || file === '') return false;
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
const WORKFLOW_PATHS = ['.github/workflows/', '.github/actions/', 'scripts/cicd/'];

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

/** Skeleton: the changed files are not read from git yet. */
export function changedFiles() {
  return null;
}
