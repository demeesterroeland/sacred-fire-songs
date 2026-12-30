#!/usr/bin/env node
/**
 * Rebuilds docs/logbook/master-tasks.md, master-walkthrough.md and master-timetracking.md (#670):
 * frozen history (everything above the marker line) + every docs/logbook/sessions/YYYY-MM-DD-<issue>-<slug>.md
 * in date order + the computed time total. Deterministic: running it twice gives the same files.
 *
 * Usage: node scripts/docs/build-logbook.mjs [--check] [--dry-run] [--root <dir>]     (npm run docs:logbook)
 *   --check     write nothing; exit 1 and name the masters that are out of date
 *   --dry-run   write nothing; name the masters that would change
 *   --root      repository root (default: the repository this script lives in)
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildMasters, isSessionFragmentName, parseSessionFragment } from './lib/logbook.mjs';

const MASTERS = { tasks: 'master-tasks.md', walkthrough: 'master-walkthrough.md', timetracking: 'master-timetracking.md' };

function parseArgs(argv) {
  const opts = { check: false, dryRun: false, root: resolve(dirname(fileURLToPath(import.meta.url)), '../..') };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--check') opts.check = true;
    else if (argv[i] === '--dry-run') opts.dryRun = true;
    else if (argv[i] === '--root') opts.root = resolve(argv[++i] ?? '');
    else throw new Error(`Unknown option: ${argv[i]}`);
  }
  return opts;
}

function main() {
  const { check, dryRun, root } = parseArgs(process.argv.slice(2));
  const logbook = join(root, 'docs/logbook');
  const sessionsDir = join(logbook, 'sessions');
  const names = existsSync(sessionsDir) ? readdirSync(sessionsDir).filter(isSessionFragmentName) : [];
  const fragments = names.map((n) => parseSessionFragment(readFileSync(join(sessionsDir, n), 'utf8'), n));

  const current = Object.fromEntries(Object.entries(MASTERS).map(([key, file]) => [key, readFileSync(join(logbook, file), 'utf8')]));
  const next = buildMasters(current, fragments);

  const stale = Object.entries(MASTERS).filter(([key]) => next[key] !== current[key]).map(([, file]) => file);
  if (check) {
    if (stale.length > 0) {
      console.error(`Out of date: ${stale.join(', ')}. Run \`npm run docs:logbook\` and commit the result.`);
      process.exit(1);
    }
    console.log('Logbook masters are up to date.');
    return;
  }
  if (dryRun) {
    console.log(stale.length > 0 ? `Would rebuild from ${fragments.length} session fragment(s): ${stale.join(', ')}` : 'Logbook masters are up to date.');
    return;
  }
  for (const [key, file] of Object.entries(MASTERS)) if (next[key] !== current[key]) writeFileSync(join(logbook, file), next[key]);
  console.log(`Logbook masters rebuilt from ${fragments.length} session fragment(s).`);
}

try {
  main();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
