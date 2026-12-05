/**
 * Logbook session fragments → generated master files (#670).
 *
 * Every session writes ONE file `docs/logbook/sessions/YYYY-MM-DD-<issue>-<slug>.md` with the fixed sections
 * `## Tasks`, `## Walkthrough` and `## Time` and never edits the three `master-*.md` files. The masters are
 * "frozen history + marker line + generated block"; `scripts/docs/build-logbook.mjs` rebuilds the generated block.
 *
 * Tested by testing/unit/tests/docs/. Spec: docs/testing/docs-fragments.feature.
 */

export const MARKER_PREFIX = '<!-- logbook:generated-below';

const FRAGMENT_NAME_RE = /^(\d{4}-\d{2}-\d{2})-([A-Za-z0-9]+)-(.+)\.md$/;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function isSessionFragmentName(name) {
  return FRAGMENT_NAME_RE.test(name ?? '');
}

/** '2026-12-05' → 'December 5, 2026' */
export function formatLongDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!m) throw new Error(`Not an ISO date (YYYY-MM-DD): "${iso}"`);
  return `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
}

/** Text between `## <heading>` and the next `## ` heading, trimmed. */
function section(text, heading, fileName) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (start === -1) throw new Error(`${fileName}: missing "## ${heading}" section`);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^## /.test(lines[i])) {
      end = i;
      break;
    }
  }
  return lines.slice(start + 1, end).join('\n').trim();
}

function parseTimeRows(body, fileName) {
  const rows = [];
  for (const line of body.split('\n')) {
    if (!line.trim().startsWith('|')) continue;
    const cells = line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
    if (/^(date|-+)$/i.test(cells[0]) || /^:?-+:?$/.test(cells[0])) continue;
    if (cells.length < 3) throw new Error(`${fileName}: time row needs date, activity and hours: ${line}`);
    const [date, ...rest] = cells;
    const hoursText = rest[rest.length - 1];
    const activity = rest.slice(0, -1).join(' | ');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${fileName}: time row date must be YYYY-MM-DD: ${line}`);
    if (!/^\d+(\.\d+)?$/.test(hoursText)) throw new Error(`${fileName}: time row hours must be a number: ${line}`);
    rows.push({ date, activity, hours: Number(hoursText) });
  }
  return rows;
}

/**
 * @param {string} text fragment content
 * @param {string} fileName base name, `YYYY-MM-DD-<issue>-<slug>.md`
 */
export function parseSessionFragment(text, fileName) {
  const m = FRAGMENT_NAME_RE.exec(fileName ?? '');
  if (!m) throw new Error(`${fileName}: file name must be YYYY-MM-DD-<issue>-<slug>.md`);
  const [, date, issue, slug] = m;
  const titleLine = text.split('\n').find((l) => /^# \S/.test(l));
  if (!titleLine) throw new Error(`${fileName}: missing "# <title>" line`);
  return {
    fileName,
    date,
    issue,
    slug,
    title: titleLine.replace(/^# /, '').trim(),
    tasks: section(text, 'Tasks', fileName),
    walkthrough: section(text, 'Walkthrough', fileName),
    time: parseTimeRows(section(text, 'Time', fileName), fileName),
  };
}

// Filled in by the next green commits.
export const splitHistory = () => '';
export const historyHours = () => 0;
export const formatHours = () => '';
export const buildMasters = () => ({ tasks: '', walkthrough: '', timetracking: '' });
