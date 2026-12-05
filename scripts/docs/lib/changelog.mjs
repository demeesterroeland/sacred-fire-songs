/**
 * Changelog fragments → version, date and changelog rows at promotion (#670).
 *
 * A work branch that changes a versioned `docs/**` file adds `docs/<area>/changelog.d/<issue>-<slug>.md`:
 *
 *     ---
 *     file: docs/design/application-analysis&design.md      (repeat the line for more target files)
 *     date: 2026-12-05
 *     ---
 *     Story 3.6.5 (#278): the users overview sorts by name.
 *
 * It never edits the `**Version:**` header, the `**Date:**` line or the changelog table. When `develop` is
 * promoted to `main`, scripts/docs/release-changelogs.mjs gives every fragment the next version of its target
 * file, writes the changelog row and the header and deletes the fragment.
 *
 * Tested by testing/unit/tests/docs/. Spec: docs/testing/docs-fragments.feature.
 */

export const FRAGMENT_DIR = 'changelog.d';

export function isChangelogFragmentName(name) {
  return /\.md$/.test(name ?? '') && name !== 'README.md';
}

/** '2.73' → '2.74', '1.9' → '1.10' (minor version + 1). */
export function bumpVersion(version) {
  const parts = String(version).split('.');
  if (parts.length < 2 || parts.some((p) => !/^\d+$/.test(p))) throw new Error(`Not a version number: "${version}"`);
  parts[parts.length - 1] = String(Number(parts[parts.length - 1]) + 1);
  return parts.join('.');
}

/**
 * @param {string} text fragment content
 * @param {string} fileName base name of the fragment (used in error messages)
 * @returns {{ fileName: string, files: string[], date: string, description: string }}
 */
export function parseChangelogFragment(text, fileName) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text ?? '');
  if (!m) throw new Error(`${fileName}: a changelog fragment starts with a "---" front matter block (file:, date:)`);
  const files = [];
  let date = '';
  for (const line of m[1].split(/\r?\n/)) {
    if (line.trim() === '') continue;
    const kv = /^([A-Za-z-]+):\s*(.*?)\s*$/.exec(line);
    if (!kv) throw new Error(`${fileName}: cannot read front matter line "${line}"`);
    const [, key, value] = kv;
    if (key === 'file') files.push(value);
    else if (key === 'date') date = value;
    else if (key === 'version') throw new Error(`${fileName}: a fragment has no version number; the version is assigned when develop is promoted`);
    else throw new Error(`${fileName}: unknown front matter key "${key}"`);
  }
  if (files.length === 0) throw new Error(`${fileName}: missing "file:" (the docs file this fragment changes)`);
  if (!date) throw new Error(`${fileName}: missing "date:" (YYYY-MM-DD)`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${fileName}: "date:" must be YYYY-MM-DD, got "${date}"`);
  const description = m[2].trim().replace(/\s*\r?\n\s*/g, ' ').replace(/(?<!\\)\|/g, '\\|');
  if (description === '') throw new Error(`${fileName}: missing description (the text after the front matter)`);
  return { fileName, files, date, description };
}

// Filled in by the next green commit.
export const applyFragments = () => ({ text: '', versions: [] });
