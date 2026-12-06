#!/usr/bin/env node
/**
 * Assigns versions and writes changelog rows from the fragments under docs/**\/changelog.d/ (#670).
 *
 * Run once when `develop` is promoted to `main` (see docs/guides/development-workflow.md): every fragment
 * gets the next version of its target file, the changelog row and the `**Version:**` / `**Date:**` header are
 * written once per file, and the fragments are deleted. Work branches never run this.
 *
 * A fragment may still name a generated file (docs/design/db-schema.sql, #821): that target is skipped, the file has no
 * version, and the fragment is consumed with the rest.
 *
 * Usage: node scripts/docs/release-changelogs.mjs [--check] [--dry-run] [--root <dir>]
 *   --check     write nothing; exit 1 and list the pending fragments
 *   --dry-run   print "<file>: <old> → <new>" per file; write and delete nothing
 *   --root      repository root (default: the repository this script lives in)
 */
import { existsSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyFragments, FRAGMENT_DIR, GENERATED_DOC_FILES, isChangelogFragmentName, isGeneratedDocFile, parseChangelogFragment } from './lib/changelog.mjs';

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

/** Repo-relative paths of every fragment under docs/**\/changelog.d/. */
function findFragments(root) {
  const found = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) {
        if (name === 'node_modules') continue;
        walk(p);
      } else if (basename(dirname(p)) === FRAGMENT_DIR && isChangelogFragmentName(name)) {
        found.push(relative(root, p).split('\\').join('/'));
      }
    }
  };
  if (existsSync(join(root, 'docs'))) walk(join(root, 'docs'));
  return found.sort();
}

const basename = (p) => p.split(/[\\/]/).pop();

function main() {
  const { check, dryRun, root } = parseArgs(process.argv.slice(2));
  const paths = findFragments(root);
  if (paths.length === 0) {
    console.log('No pending changelog fragments.');
    return;
  }
  if (check) {
    console.error(`Pending changelog fragments (run \`npm run docs:release\`):\n${paths.map((p) => `  ${p}`).join('\n')}`);
    process.exit(1);
  }

  const byTarget = new Map();
  for (const rel of paths) {
    const fragment = parseChangelogFragment(readFileSync(join(root, rel), 'utf8'), basename(rel));
    for (const target of fragment.files) {
      if (!byTarget.has(target)) byTarget.set(target, []);
      byTarget.get(target).push(fragment);
    }
  }

  // Compute everything first so a bad fragment changes nothing.
  const results = [];
  const generated = [];
  for (const [target, fragments] of [...byTarget].sort(([a], [b]) => a.localeCompare(b))) {
    if (isGeneratedDocFile(target)) {
      generated.push(target);
      continue;
    }
    const abs = join(root, target);
    if (!existsSync(abs)) throw new Error(`${target}: target file of ${fragments.map((f) => f.fileName).join(', ')} does not exist`);
    const before = readFileSync(abs, 'utf8');
    const { text, versions } = applyFragments(before, target, fragments);
    const old = /\*\*Version:\*\*\s*(\d+(?:\.\d+)+)/.exec(before)[1];
    results.push({ target, abs, text, from: old, to: versions[versions.length - 1] });
  }

  for (const target of generated) console.log(`${target}: generated, not versioned (regenerate it with \`${GENERATED_DOC_FILES[target]}\`); its fragments are dropped`);
  for (const r of results) console.log(`${r.target}: ${r.from} → ${r.to}`);
  if (dryRun) return;
  for (const r of results) writeFileSync(r.abs, r.text);
  for (const rel of paths) unlinkSync(join(root, rel));
  console.log(`Released ${paths.length} changelog fragment(s) into ${results.length} file(s).`);
}

try {
  main();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
