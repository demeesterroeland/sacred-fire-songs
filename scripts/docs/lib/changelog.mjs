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
 * Tested by testing/unit/tests/docs/. Spec: testing/bdd/features/docs/docs-fragments.feature.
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

const HEADER_LINES = 40;
const VERSION_RE = /^(\s*\*\*Version:\*\*\s*)(\d+(?:\.\d+)+)/;
const DATE_RE = /(\*\*Date:\*\*\s*)([A-Za-z]+ \d{1,2}, \d{4})/;
const UP_TO_RE = /(migrations up to )([A-Za-z]+ \d{1,2}, \d{4})/;
const ROW_RE = /^\|\s*(\*\*)?(\d+(?:\.\d+)+)(\*\*)?\s*\|/;
const SQL_ENTRY_RE = /^(\s*)\(v\d+(?:\.\d+)+:/;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function compareVersions(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/** '2026-12-05' written like `sample` ("Dec 5, 2026" or "December 5, 2026"; default short). */
function formatDateLike(iso, sample) {
  const [y, m, d] = iso.split('-').map(Number);
  const month = MONTHS[m - 1];
  const sampleMonth = /^([A-Za-z]+) /.exec(sample ?? '')?.[1] ?? '';
  const long = sampleMonth.length > 3 && MONTHS.includes(sampleMonth);
  return `${long ? month : month.slice(0, 3)} ${d}, ${y}`;
}

const byDateThenName = (a, b) => (a.date === b.date ? a.fileName.localeCompare(b.fileName) : a.date.localeCompare(b.date));

/** Sets the `**Version:**` and `**Date:**` header; returns the date text that was there before (style sample). */
function updateHeader(lines, versionIdx, newVersion, isoDate) {
  lines[versionIdx] = lines[versionIdx].replace(VERSION_RE, `$1${newVersion}`);
  let dateIdx = -1;
  for (let i = versionIdx; i < Math.min(lines.length, HEADER_LINES); i++) {
    if (i > versionIdx && /^## /.test(lines[i])) break;
    if (DATE_RE.test(lines[i])) {
      dateIdx = i;
      break;
    }
  }
  if (dateIdx === -1) return undefined;
  const sample = DATE_RE.exec(lines[dateIdx])[2];
  lines[dateIdx] = lines[dateIdx].replace(DATE_RE, (_, label) => `${label}${formatDateLike(isoDate, sample)}`);
  const upTo = lines.findIndex((l, i) => i < HEADER_LINES && UP_TO_RE.test(l));
  if (upTo !== -1) lines[upTo] = lines[upTo].replace(UP_TO_RE, (_, label) => `${label}${formatDateLike(isoDate, sample)}`);
  return sample;
}

function insertTableRows(lines, filePath, versioned, headerDate) {
  const header = lines.findIndex((l) => /^\|\s*Version\s*\|/i.test(l));
  if (header === -1) throw new Error(`${filePath}: no changelog table (a "| Version | Date | … |" header line)`);
  let end = header;
  while (end + 1 < lines.length && lines[end + 1].startsWith('|')) end++;
  const numbered = [];
  for (let i = header; i <= end; i++) if (ROW_RE.test(lines[i])) numbered.push(i);
  const newest = numbered.reduce((best, i) => (best === -1 || compareVersions(ROW_RE.exec(lines[i])[2], ROW_RE.exec(lines[best])[2]) > 0 ? i : best), -1);
  const sample = newest === -1 ? '' : lines[newest];
  const bold = ROW_RE.exec(sample)?.[1] ? '**' : '';
  const trailing = /\s*$/.exec(sample)?.[0] ?? '';
  const rowDateSample = sample ? sample.split('|')[2]?.trim() : headerDate;
  const rows = versioned.map(({ version, fragment }) => `| ${bold}${version}${bold} | ${formatDateLike(fragment.date, rowDateSample ?? headerDate)} | ${fragment.description} |${trailing}`);
  const descending = numbered.length >= 2 && compareVersions(ROW_RE.exec(lines[numbered[0]])[2], ROW_RE.exec(lines[numbered[numbered.length - 1]])[2]) > 0;
  if (descending) lines.splice(numbered[0], 0, ...rows.reverse());
  else lines.splice(numbered.length > 0 ? numbered[numbered.length - 1] + 1 : Math.min(header + 2, end + 1), 0, ...rows);
}

function insertSqlEntries(lines, filePath, versioned) {
  const first = lines.findIndex((l, i) => i < 200 && SQL_ENTRY_RE.test(l));
  if (first === -1) throw new Error(`${filePath}: no "(vX.Y: …)" changelog entries in the header comment`);
  const indent = SQL_ENTRY_RE.exec(lines[first])[1];
  lines.splice(first, 0, ...versioned.map(({ version, fragment }) => `${indent}(v${version}: ${fragment.description})`).reverse());
}

/**
 * Gives every fragment the next version of the file, writes the changelog rows (or SQL header entries) and sets the
 * header version and date once. Fragments are applied oldest first (date, then file name).
 * @returns {{ text: string, versions: string[] }}
 */
export function applyFragments(text, filePath, fragments) {
  const lines = text.split('\n');
  const versionIdx = lines.findIndex((l, i) => i < HEADER_LINES && VERSION_RE.test(l));
  if (versionIdx === -1) throw new Error(`${filePath}: no "**Version:**" header in the first ${HEADER_LINES} lines, so it is not a versioned file`);
  const sorted = [...fragments].sort(byDateThenName);
  if (sorted.length === 0) return { text, versions: [] };

  const isSql = filePath.endsWith('.sql');
  if (isSql && sorted.some((f) => f.description.includes('*/'))) throw new Error(`${filePath}: a description may not contain "*/" (it would close the header comment)`);

  let version = VERSION_RE.exec(lines[versionIdx])[2];
  const versioned = sorted.map((fragment) => ({ fragment, version: (version = bumpVersion(version)) }));
  const lastDate = sorted[sorted.length - 1].date;

  const headerDate = updateHeader(lines, versionIdx, version, lastDate);
  if (isSql) insertSqlEntries(lines, filePath, versioned);
  else insertTableRows(lines, filePath, versioned, headerDate);
  return { text: lines.join('\n'), versions: versioned.map((v) => v.version) };
}
