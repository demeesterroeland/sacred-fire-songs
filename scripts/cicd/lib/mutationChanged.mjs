#!/usr/bin/env node
/**
 * Warning-only mutation check of the lines a pull request changes (Story 9.1.12, #694).
 *
 * Stryker runs only on the added and modified lines of the files that the nightly run covers
 * (`mutate` in stryker.config.json, the only list), and the mutants no test caught are listed.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/** Stryker reads `mutate` in order: a pattern adds files, a `!` pattern takes them away again. */
export function inScope(file, patterns) {
  let included = false;
  for (const pattern of patterns) {
    const negated = pattern.startsWith('!');
    if (path.posix.matchesGlob(file, negated ? pattern.slice(1) : pattern)) included = !negated;
  }
  return included;
}

/** The added and modified lines of a `git diff -U0` patch of one file, as `[first, last]` of the new file. */
export function changedLines(patch) {
  return [...patch.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)]
    .map(([, start, count = '1']) => [Number(start), Number(start) + Number(count) - 1])
    .filter(([start, end]) => end >= start); // a count of 0 is a hunk that only deletes
}

/** The fields of a `-z` listing: names stay as they are on disk, whatever characters they hold. */
const fields = (output) => output.split('\0').slice(0, -1);

/**
 * The files in scope that differ from the merge base of `base` and HEAD, with their changed lines.
 * Compares with the working tree, so a local run also sees work that is not committed yet.
 * Commits that `base` gained, merged or not, are not changes of this branch.
 */
export function changedInScope({ cwd, base, patterns }) {
  // Argument arrays, no shell; --literal-pathspecs keeps `[id].ts` from being read as a pattern.
  const git = (...args) =>
    execFileSync('git', ['--literal-pathspecs', ...args], { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  const mergeBase = git('merge-base', base, 'HEAD').trim();
  const diff = (...args) => git('diff', '--no-ext-diff', '--no-textconv', '--no-color', '--text', '--find-renames', ...args);

  const changed = [];
  const status = fields(diff('--name-status', '-z', mergeBase));
  for (let i = 0; i < status.length; ) {
    const kind = status[i++][0];
    const paths = status.slice(i, (i += kind === 'R' || kind === 'C' ? 2 : 1));
    const file = paths.at(-1);
    if (kind === 'D' || !inScope(file, patterns)) continue;
    const ranges = changedLines(diff('--unified=0', mergeBase, '--', ...paths));
    if (ranges.length > 0) changed.push({ file, ranges });
  }
  for (const file of fields(git('ls-files', '--others', '--exclude-standard', '-z'))) {
    if (!inScope(file, patterns)) continue;
    const text = readFileSync(path.join(cwd, file), 'utf8');
    const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
    if (text) changed.push({ file, ranges: [[1, lines]] });
  }
  return changed.sort((a, b) => (a.file < b.file ? -1 : 1));
}

/** Above this, a pull request is mutated only in part: a run costs time per mutant. */
export const MAX_LINES = 300;

/**
 * Stryker 10 syntax: `path:firstLine-lastLine`, 1-based and inclusive. A mutant is made only when the
 * whole piece of code it replaces lies inside the range. The path is a glob, and a range may not
 * be combined with one, so each glob character goes into a class of its own, which matches it literally.
 */
const strykerPath = (file) => (/\\|\{[^{}]*(,|\.\.)[^{}]*\}/.test(file) ? null : file.replace(/[*?()[\]]/g, '[$&]'));

/**
 * @param {Array<{ file: string, ranges: number[][] }>} changed
 * @returns the `mutate` patterns, the number of lines in them and what was left out
 */
export function planRanges(changed, { maxLines = MAX_LINES } = {}) {
  const plan = { mutate: [], lines: 0, skipped: [] };
  for (const { file, ranges } of changed) {
    const pattern = strykerPath(file);
    if (pattern === null) {
      plan.skipped.push({ file, ranges, why: 'file name' });
      continue;
    }
    const rest = [];
    for (const [start, end] of ranges) {
      const last = Math.min(end, start + (maxLines - plan.lines) - 1);
      if (last >= start) {
        plan.mutate.push(`${pattern}:${start}-${last}`);
        plan.lines += last - start + 1;
      }
      if (last < end) rest.push([Math.max(start, last + 1), end]);
    }
    if (rest.length > 0) plan.skipped.push({ file, ranges: rest, why: 'line limit' });
  }
  return plan;
}

const UNCAUGHT = ['Survived', 'NoCoverage'];
const CAUGHT = ['Killed', 'Timeout'];
const NOT_TESTABLE = ['CompileError', 'RuntimeError', 'Ignored'];

/** The code of a report location (1-based lines and columns, end column exclusive). */
function slice(lines, { start, end }) {
  const part = lines.slice(start.line - 1, end.line);
  part[part.length - 1] = part.at(-1).slice(0, end.column - 1);
  part[0] = part[0].slice(start.column - 1);
  return part.join('\n');
}

/** From a Stryker JSON report: the mutants no test caught, and how many were tested at all. */
export function uncaughtMutants(report) {
  const uncaught = [];
  let tested = 0;
  for (const [file, { source, mutants }] of Object.entries(report.files)) {
    const lines = source.split(/\r?\n/);
    for (const { status, replacement, location } of mutants) {
      // Anything else (Pending, or a status of a newer version) would pass for "caught".
      if (![...UNCAUGHT, ...CAUGHT, ...NOT_TESTABLE].includes(status)) throw new Error(`The report has a mutant with status ${status}`);
      if (NOT_TESTABLE.includes(status)) continue;
      tested += 1;
      if (!UNCAUGHT.includes(status)) continue;
      uncaught.push({
        file,
        line: location.start.line,
        endLine: location.end.line,
        original: slice(lines, location),
        mutated: replacement ?? '',
        status,
      });
    }
  }
  uncaught.sort((a, b) => (a.file === b.file ? a.line - b.line || a.endLine - b.endLine : a.file < b.file ? -1 : 1));
  return { uncaught, tested };
}

const MAX_ROWS = 100;
const MAX_ANNOTATIONS = 10; // GitHub shows ten warnings of a step
const MAX_CODE = 80;

/** Code on one line, short enough to read. */
function oneLine(code) {
  const text = code.replace(/\s+/g, ' ').trim();
  return text.length > MAX_CODE ? `${text.slice(0, MAX_CODE - 1)}…` : text;
}

/** A table cell: every ASCII punctuation mark as an entity, so no code can act as Markdown or HTML. */
const cell = (text) => `<code>${text.replace(/[!-/:-@[-`{-~]/g, (c) => `&#${c.charCodeAt(0)};`)}</code>`;

const label = (status) => (status === 'NoCoverage' ? 'no coverage' : 'survived');

/** The step summary (Markdown) of a finished run. */
export function summary({ uncaught, tested }) {
  if (tested === 0) return 'No mutants in the changed lines: nothing to mutate.';
  if (uncaught.length === 0) return `✅ All ${tested} mutants in the changed lines were caught by a test.`;
  const rows = uncaught
    .slice(0, MAX_ROWS)
    .map((m) => `| ${cell(oneLine(`${m.file}:${m.line}`))} | ${cell(oneLine(m.original))} | ${cell(oneLine(m.mutated))} | ${label(m.status)} |`);
  return [
    `⚠️ **${uncaught.length} of ${tested} mutants** in the changed lines were not caught by a test. This is a warning, not a failure.`,
    '',
    'Add or sharpen a test that fails when the code reads as in the "Mutated" column. An equivalent mutant (one that cannot change any behaviour) may be ignored.',
    '',
    '| File:line | Original | Mutated | Result |',
    '| --- | --- | --- | --- |',
    ...rows,
    ...(uncaught.length > MAX_ROWS ? ['', `…and ${uncaught.length - MAX_ROWS} more: see the HTML report.`] : []),
  ].join('\n');
}

const escapeData = (value) => value.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const escapeProperty = (value) => escapeData(value).replace(/:/g, '%3A').replace(/,/g, '%2C');

/** Workflow commands that put a warning on the changed lines. */
export function annotations(uncaught) {
  const lines = uncaught.slice(0, MAX_ANNOTATIONS).map((m) => {
    const title = m.status === 'NoCoverage' ? 'Mutant without coverage' : 'Mutant survived';
    const message = `\`${oneLine(m.original)}\` can become \`${oneLine(m.mutated)}\` and no test fails.`;
    return `::warning file=${escapeProperty(m.file)},line=${m.line},endLine=${m.endLine},title=${title}::${escapeData(message)}`;
  });
  const rest = uncaught.length - lines.length;
  if (rest > 0) lines.push(`::notice title=Mutation check::${rest} more uncaught mutants: see the step summary of this job.`);
  return lines;
}
