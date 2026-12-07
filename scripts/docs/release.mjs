#!/usr/bin/env node
/**
 * The docs release step, `npm run docs:release` (see docs/guides/development-workflow.md §7): folds in the story
 * fragments, releases the changelog fragments and rebuilds the logbook masters. Every changelog fragment is checked
 * before the first step writes. Work branches never run this without --dry-run.
 *
 * One script instead of a chain of commands in package.json: npm appends the options after `--` to the end of the
 * line, so in a chain `--dry-run` reached only the last command and the others really released.
 *
 * Usage: npm run docs:release [-- --dry-run]
 *   --dry-run   show what each step would do; write and delete nothing
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

/** Runs one step; a failing step ends the release with its exit code. */
function step(script, args = [], stdout = 'inherit') {
  const { status, error } = spawnSync(process.execPath, [join(HERE, script), ...args], { stdio: ['ignore', stdout, 'inherit'] });
  if (error) throw error;
  if (status !== 0) process.exit(status ?? 1);
}

const args = process.argv.slice(2);
const unknown = args.find((arg) => arg !== '--dry-run');
if (unknown !== undefined) {
  console.error(`Unknown option: ${unknown}`);
  process.exit(1);
}
// `npm run docs:release --dry-run`, without the `--`: npm takes the option itself and still runs the script.
const dryRun = args.includes('--dry-run') || process.env.npm_config_dry_run === 'true';

if (dryRun) {
  for (const script of ['release-stories.mjs', 'release-changelogs.mjs', 'build-logbook.mjs']) step(script, ['--dry-run']);
  console.log('Dry run: nothing was written.');
} else {
  step('release-changelogs.mjs', ['--dry-run'], 'ignore');
  for (const script of ['release-stories.mjs', 'release-changelogs.mjs', 'build-logbook.mjs']) step(script);
}
