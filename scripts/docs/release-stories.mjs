#!/usr/bin/env node
/**
 * Folds the story fragments of docs/logbook/stories.d/ into the epic story table and the design
 * progress list (#784).
 * Part of `npm run docs:release` (see docs/guides/development-workflow.md §7). Work branches never run this.
 *
 * Usage: node scripts/docs/release-stories.mjs [--check] [--root <dir>]
 *   --check     write nothing; exit 1 and list the pending fragments
 *   --root      repository root (default: the repository this script lives in)
 */
import { existsSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addProgressBullets, addStoryRows, parseStoryFragment } from './lib/stories.mjs';

const FRAGMENT_DIR = 'docs/logbook/stories.d';
const EPICS_FILE = 'docs/logbook/epic&user stories.md';
const DESIGN_FILE = 'docs/design/application-analysis&design.md';

function parseArgs(argv) {
  const opts = { check: false, root: resolve(dirname(fileURLToPath(import.meta.url)), '../..') };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--check') opts.check = true;
    else if (argv[i] === '--root') opts.root = resolve(argv[++i] ?? '');
    else throw new Error(`Unknown option: ${argv[i]}`);
  }
  return opts;
}

function main() {
  const { check, root } = parseArgs(process.argv.slice(2));
  const dir = join(root, FRAGMENT_DIR);
  const names = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.md') && n !== 'README.md').sort() : [];
  if (names.length === 0) {
    console.log('No pending story fragments.');
    return;
  }
  if (check) {
    console.error(`Pending story fragments (run \`npm run docs:release\`):\n${names.map((n) => `  ${FRAGMENT_DIR}/${n}`).join('\n')}`);
    process.exit(1);
  }
  const fragments = names.map((n) => parseStoryFragment(readFileSync(join(dir, n), 'utf8'), n));

  // Compute everything first so a bad fragment changes nothing.
  const results = [];
  for (const [file, fold, wanted] of [[EPICS_FILE, addStoryRows, (f) => f.epic], [DESIGN_FILE, addProgressBullets, (f) => f.progress]]) {
    if (!fragments.some(wanted)) continue;
    const path = join(root, file);
    results.push([path, fold(readFileSync(path, 'utf8'), fragments)]);
  }
  for (const [path, text] of results) writeFileSync(path, text);
  for (const name of names) unlinkSync(join(dir, name));
  console.log(`Folded ${fragments.length} story fragment(s).`);
}

try {
  main();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
