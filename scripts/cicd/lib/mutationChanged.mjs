#!/usr/bin/env node
/**
 * Warning-only mutation check of the lines a pull request changes (Story 9.1.12, #694).
 *
 * Stryker runs only on the added and modified lines of the files that the nightly run covers
 * (`mutate` in stryker.config.json, the only list), and the mutants no test caught are listed.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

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
    const ranges = changedLines(diff('--unified=0', '--inter-hunk-context=0', mergeBase, '--', ...paths));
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
    for (const { status, replacement, location, coveredBy, static: isStatic } of mutants) {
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
        // When no test ran any mutated code Stryker has no coverage data and says "Survived".
        status: coveredBy === undefined && isStatic === undefined ? 'NoCoverage' : status,
      });
    }
  }
  uncaught.sort((a, b) => (a.file === b.file ? a.line - b.line || a.endLine - b.endLine : a.file < b.file ? -1 : 1));
  return { uncaught, tested };
}

const MAX_ROWS = 100;
const MAX_ANNOTATIONS = 10; // GitHub shows ten warnings of a step
const MAX_CODE = 80;
const MAX_SKIPPED = 50;

const oneLine = (text) => text.replace(/\s+/g, ' ').trim();

/** Code on one line, short enough to read. Never for a path: its end is what matters. */
function shortCode(code) {
  const text = oneLine(code);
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
    .map((m) => `| ${cell(oneLine(`${m.file}:${m.line}`))} | ${cell(shortCode(m.original))} | ${cell(shortCode(m.mutated))} | ${label(m.status)} |`);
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
    const message = `\`${shortCode(m.original)}\` can become \`${shortCode(m.mutated)}\` and no test fails.`;
    return `::warning file=${escapeProperty(m.file)},line=${m.line},endLine=${m.endLine},title=${title}::${escapeData(message)}`;
  });
  const rest = uncaught.length - lines.length;
  if (rest > 0) lines.push(`::notice title=Mutation check::${rest} more uncaught mutants: see the step summary of this job.`);
  return lines;
}

const CONFIG_FILE = 'stryker.config.json';
// Apart from reports/mutation/, so a run does not overwrite the report of a local full run.
const REPORT_DIR = 'reports/mutation-pr';
const RUN_CONFIG = `${REPORT_DIR}/stryker.config.json`;
const JSON_REPORT = `${REPORT_DIR}/mutation.json`;

function spawnStryker(cwd, args) {
  const bin = path.join(cwd, 'node_modules/@stryker-mutator/core/bin/stryker.js');
  return (configFile) => spawnSync(process.execPath, [bin, 'run', configFile, ...args], { cwd, stdio: 'inherit' }).status ?? 1;
}

/** Runs Stryker with `config`; the report, or why there is none. */
function mutationRun(cwd, config, runStryker) {
  mkdirSync(path.join(cwd, REPORT_DIR), { recursive: true });
  rmSync(path.join(cwd, JSON_REPORT), { force: true }); // never read the result of an earlier run
  writeFileSync(path.join(cwd, RUN_CONFIG), `${JSON.stringify(config, null, 2)}\n`);
  const code = runStryker(RUN_CONFIG);
  if (code !== 0) return { failure: `exit code ${code}` };
  if (!existsSync(path.join(cwd, JSON_REPORT))) return { report: null };
  return { report: JSON.parse(readFileSync(path.join(cwd, JSON_REPORT), 'utf8')) };
}

function skippedList(skipped) {
  const all = skipped.flatMap(({ file, ranges, why }) => ranges.map(([start, end]) => `- ${cell(oneLine(`${file}:${start}-${end}`))} (${why})`));
  return all.length > MAX_SKIPPED ? [...all.slice(0, MAX_SKIPPED), `- …and ${all.length - MAX_SKIPPED} more`] : all;
}

/** Plain text for a terminal or a job log: no control characters from a file or its code. */
const plain = (text) => oneLine(text).replace(/\p{Cc}/gu, '?');

/**
 * The whole check. Returns the exit code: 0 whatever the tests caught (a warning-only check),
 * 1 only when there is no result because Stryker did not finish.
 *
 * @param {{ cwd?: string, base: string, planOnly?: boolean, strykerArgs?: string[],
 *   runStryker?: (configFile: string) => number, log?: (line: string) => void, env?: Record<string, string | undefined> }} options
 */
export function runCheck({ cwd = process.cwd(), base, planOnly = false, strykerArgs = [], runStryker, log = console.log, env = process.env }) {
  const say = (markdown) => {
    if (env.GITHUB_STEP_SUMMARY) appendFileSync(env.GITHUB_STEP_SUMMARY, `${markdown}\n\n`);
  };
  const tell = (text) => {
    log(text);
    say(text);
  };

  const settings = JSON.parse(readFileSync(path.join(cwd, CONFIG_FILE), 'utf8'));
  const changed = changedInScope({ cwd, base, patterns: settings.mutate });
  const plan = planRanges(changed);
  const mutate = plan.mutate.length > 0;
  if (env.GITHUB_OUTPUT && planOnly) appendFileSync(env.GITHUB_OUTPUT, `mutate=${mutate}\n`);

  if (!mutate && plan.skipped.length === 0) {
    tell('No changed line in the mutation scope (`mutate` in stryker.config.json): nothing to mutate.');
    return 0;
  }
  if (planOnly && mutate) return 0; // the run that follows reports

  if (mutate) {
    const files = new Set(plan.mutate.map((range) => range.slice(0, range.lastIndexOf(':')))).size;
    tell(`Mutating ${plan.lines} changed line${plan.lines === 1 ? '' : 's'} in ${files} file(s), compared with ${base}.`);
  }
  if (plan.skipped.length > 0) {
    log(`Skipped: ${plan.skipped.map((s) => `${plain(s.file)} (${s.why})`).join(', ')}`);
    say([`**Skipped, not checked** (a run takes at most ${MAX_LINES} changed lines):`, '', ...skippedList(plan.skipped)].join('\n'));
  }
  if (!mutate) return 0;

  const run = runStryker ?? spawnStryker(cwd, strykerArgs);
  const config = {
    ...settings,
    mutate: plan.mutate,
    thresholds: { ...settings.thresholds, break: null }, // survivors never fail this check
    reporters: ['progress', 'html', 'json'],
    htmlReporter: { fileName: `${REPORT_DIR}/mutation.html` },
    jsonReporter: { fileName: JSON_REPORT },
    incremental: false,
    allowEmpty: true,
  };
  let result = mutationRun(cwd, config, run);
  if (result.report === null) {
    // No test imports the changed files, so Stryker found no test and stopped without a report.
    // Add the tests of the files `mutate` names, with a range of zero width: nothing there is mutated.
    const anchors = settings.mutate.filter((p) => !/^!|[*?{[]/.test(p) && existsSync(path.join(cwd, p))).map((p) => `${p}:1:0-1:0`);
    result = mutationRun(cwd, { ...config, mutate: [...plan.mutate, ...anchors], allowEmpty: false }, run);
  }
  if (!result.report) {
    tell(`❌ Stryker failed (${result.failure ?? 'no report'}). This is not a result: no mutant was judged. See the log of this run.`);
    return 1;
  }

  const outcome = uncaughtMutants(result.report);
  say(summary(outcome));
  if (outcome.uncaught.length === 0) log(summary(outcome));
  else {
    log(`${outcome.uncaught.length} of ${outcome.tested} mutants in the changed lines were not caught:`);
    for (const m of outcome.uncaught) {
      log(`  ${plain(`${m.file}:${m.line}`)}  ${label(m.status)}  \`${plain(shortCode(m.original))}\` -> \`${plain(shortCode(m.mutated))}\``);
    }
    if (env.GITHUB_ACTIONS) for (const line of annotations(outcome.uncaught)) log(line);
  }
  log(`Report: ${REPORT_DIR}/mutation.html`);
  return 0;
}

/** `[--plan] [--base <ref>] [options of stryker run]` */
function main(argv) {
  const args = [...argv];
  const planOnly = args.includes('--plan');
  if (planOnly) args.splice(args.indexOf('--plan'), 1);
  let base = process.env.MUTATION_BASE || 'origin/develop';
  if (args.includes('--base')) base = args.splice(args.indexOf('--base'), 2)[1];
  try {
    process.exitCode = runCheck({ base, planOnly, strykerArgs: args });
  } catch (error) {
    const message = `Mutation check could not run: ${(error instanceof Error ? error.message : String(error)).split('\n')[0]}`;
    console.log(plain(message));
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `❌ ${message}\n`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
