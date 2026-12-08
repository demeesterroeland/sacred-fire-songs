/**
 * Story fragments → story table rows and design progress bullets at release (#784).
 *
 * A work branch with a NEW story adds `docs/logbook/stories.d/<issue>-<slug>.md` instead of appending a row to
 * the story table of its epic:
 *
 *     ---
 *     story: 6.1.43
 *     issue: 770
 *     epic: 6.1
 *     status: Implemented
 *     pri: B                       (one line per table column; the key is the column header, "Blocked by" → blocked-by)
 *     title: As a user, I want …
 *     section: 6.12                (heading of the design document that gets the bullet)
 *     progress: **Name (Story 6.1.43, #770):** one line
 *     ---
 *
 * It adds no row or bullet to the shared documents itself; `npm run docs:release`
 * (scripts/docs/release-stories.mjs) writes them.
 *
 * Tested by testing/contracts/vitest/docs/. Spec: testing/bdd/features/docs/docs-fragments.feature.
 */

import { compareVersions } from './changelog.mjs';

const EMPTY_CELL = '—';
export const ROW_ID_RE = /^\|\s*(\d+(?:\.\d+)+)\s*\|/;
const STORY_TABLE_RE = /^\|\s*Story\s*\|\s*Issue\s*\|/i;

const tableCells = (line) => line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
const columnKey = (header) => header.toLowerCase().replace(/\s+/g, '-');

export function parseStoryFragment(text, fileName) {
  const fail = (message) => {
    throw new Error(`${fileName}: ${message}`);
  };
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text ?? '');
  if (!m) fail('a story fragment is a "---" front matter block');
  const fields = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (line.trim() === '') continue;
    const kv = /^([a-z][a-z-]*):\s*(.*?)\s*$/.exec(line);
    if (!kv) fail(`cannot read front matter line "${line}"`);
    if (kv[1] in fields) fail(`"${kv[1]}:" is given twice`);
    fields[kv[1]] = kv[2];
  }
  const { story, issue, epic, status, section, progress, ...cells } = fields;
  if (!/^\d+(\.\d+)+$/.test(story ?? '')) fail('missing or unreadable "story:" (the story id, like 6.1.43)');
  if (!issue) fail('missing "issue:" (the GitHub issue number, or — when there is none)');
  if (!epic && !section && !progress) fail('nothing to add: give "epic:" (a table row) and/or "section:" + "progress:" (a bullet)');
  if (epic) {
    if (!story.startsWith(`${epic}.`)) fail(`story ${story} does not belong to epic ${epic}`);
    if (!status) fail('missing "status:" (for the row)');
    if (!cells.title) fail('missing "title:" (for the row)');
  }
  if (progress && !section) fail('missing "section:" (the design document heading that gets the bullet)');
  if (section && !progress) fail('missing "progress:" (the bullet text)');
  if (progress && bulletStoryId(`* ${progress}`) !== story) fail(`"progress:" has to name Story ${story} in its bold label or status line`);
  const number = issue.replace(/^#/, '');
  return { fileName, story, issue: /^\d+$/.test(number) ? `#${number}` : number, epic, status, section, progress, cells };
}

const byStoryId = (a, b) => compareVersions(a.story, b.story);
const isLater = (id, story) => id !== undefined && compareVersions(id, story) > 0;

function buildRow(header, fragment) {
  const columns = tableCells(header).map(columnKey);
  const hasStatusColumn = columns.includes('status');
  const values = columns.map((key) => {
    if (key === 'story') return fragment.story;
    if (key === 'issue') return fragment.issue;
    if (key === 'status') return `[${fragment.status}]`;
    if (key === 'title' && !hasStatusColumn) return `**[${fragment.status}]** ${fragment.cells.title}`;
    return fragment.cells[key] || EMPTY_CELL;
  }).map((value) => value.replace(/(?<!\\)\|/g, '\\|'));
  return `| ${values.join(' | ')} |`;
}

/** Line range of the story table of an epic (`| Story | Issue | …` under its `### Epic <id>:` heading). */
function storyTable(lines, fragment) {
  const heading = lines.findIndex((l) => l.startsWith(`### Epic ${fragment.epic}:`));
  let header = -1;
  for (let i = heading + 1; heading !== -1 && i < lines.length && !/^#{2,3} /.test(lines[i]); i++) {
    if (STORY_TABLE_RE.test(lines[i])) {
      header = i;
      break;
    }
  }
  if (header === -1) throw new Error(`${fragment.fileName}: no story table found under "### Epic ${fragment.epic}:"`);
  let end = header;
  while (end + 1 < lines.length && lines[end + 1].startsWith('|')) end++;
  return { header, end };
}

/** Adds one row per fragment to the story table of its epic, in story-id order. */
export function addStoryRows(text, fragments) {
  const lines = text.split('\n');
  for (const fragment of fragments.filter((f) => f.epic).sort(byStoryId)) {
    const { header, end } = storyTable(lines, fragment);
    if (lines.some((l) => ROW_ID_RE.exec(l)?.[1] === fragment.story)) {
      throw new Error(`${fragment.fileName}: story ${fragment.story} already has a table row; edit that line in place`);
    }
    const columns = tableCells(lines[header]).map(columnKey);
    const unknown = Object.keys(fragment.cells).find((key) => !columns.includes(key));
    if (unknown) throw new Error(`${fragment.fileName}: the table of epic ${fragment.epic} has no "${unknown}" column (columns: ${columns.join(', ')})`);
    let at = header + 2;
    while (at <= end && !isLater(ROW_ID_RE.exec(lines[at])?.[1], fragment.story)) at++;
    lines.splice(at, 0, buildRow(lines[header], fragment));
  }
  return lines.join('\n');
}

const HEADING_RE = /^#{1,6} +(.*)$/;
const BULLET_RE = /^(\s*)[*-] /;
// The story a bullet is about: named in its status line (`**[x]** Story 3.6.1 …`) or in its bold label
// (`**Name (Story 6.1.43, #770):** …`). A story mentioned further on in the text does not count.
const BULLET_STORY_RE = /^\s*[*-] +(?:\*\*\[[ x~]\]\*\* +Story +(\d+(?:\.\d+)+)|\*\*[^*]*?\bStory +(\d+(?:\.\d+)+)[^*]*\*\*)/;

export function bulletStoryId(line) {
  const m = BULLET_STORY_RE.exec(line);
  return m ? (m[1] ?? m[2]) : undefined;
}

/** The one heading that is `section` or starts with `section ` / `section:`. */
function sectionHeading(lines, fragment) {
  const matches = [];
  lines.forEach((line, i) => {
    const title = HEADING_RE.exec(line)?.[1];
    if (title === fragment.section || title?.startsWith(`${fragment.section} `) || title?.startsWith(`${fragment.section}:`)) matches.push(i);
  });
  if (matches.length === 0) throw new Error(`${fragment.fileName}: no heading "${fragment.section}" in the design document`);
  if (matches.length > 1) {
    throw new Error(`${fragment.fileName}: "${fragment.section}" matches more than one heading (${matches.map((i) => lines[i]).join(' / ')}); write more of the heading`);
  }
  return matches[0];
}

/** Adds the `progress` bullet of every fragment at the end of the list under its `section` heading. */
export function addProgressBullets(text, fragments) {
  const lines = text.split('\n');
  for (const fragment of fragments.filter((f) => f.progress).sort(byStoryId)) {
    const heading = sectionHeading(lines, fragment);
    let end = heading + 1;
    while (end < lines.length && !HEADING_RE.test(lines[end])) end++;
    // Only the target section counts: a story may also be described in the section of its feature (#852).
    if (lines.slice(heading + 1, end).some((l) => bulletStoryId(l) === fragment.story)) {
      throw new Error(`${fragment.fileName}: story ${fragment.story} already has a progress bullet in "${fragment.section}"; edit that line in place`);
    }
    const bullets = [];
    for (let i = heading + 1; i < end; i++) if (BULLET_RE.test(lines[i])) bullets.push(i);
    // The level of the new bullet is that of the last story bullet, else that of the first bullet of the section.
    if (bullets.length === 0) throw new Error(`${fragment.fileName}: section "${fragment.section}" has no bullet list`);
    const model = [...bullets].reverse().find((i) => bulletStoryId(lines[i]) !== undefined) ?? bullets[0];
    const indent = BULLET_RE.exec(lines[model])[1];
    const bullet = `${indent}* ${fragment.progress}`;
    const later = bullets.find((i) => isLater(bulletStoryId(lines[i]), fragment.story));
    if (later !== undefined) {
      const gap = BULLET_RE.test(lines[later - 1]) || /^\s+\S/.test(lines[later - 1]) ? [''] : [];
      lines.splice(later, 0, ...gap, bullet, '');
      continue;
    }
    let after = bullets[bullets.length - 1];
    while (after + 1 < end && /^\s+\S/.test(lines[after + 1])) after++;
    lines.splice(after + 1, 0, '', bullet);
  }
  return lines.join('\n');
}
