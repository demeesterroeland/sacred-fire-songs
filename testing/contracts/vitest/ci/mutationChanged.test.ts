import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { changedInScope, changedLines, annotations, inScope, planRanges, runCheck, summary, uncaughtMutants } from '../../../../scripts/cicd/lib/mutationChanged.mjs';
import {
  REPO_ROOT,
  actionRefs,
  isPinnedToSha,
  loadWorkflow,
  readRepoFile,
  readRepoJson,
  triggerBranches,
  workflowExists,
} from '../../../support/workflowContract';

/**
 * Warning-only mutation check of the lines a pull request changes (Story 9.1.12, #694).
 * The nightly full run (mutation.test.ts) stays as it is.
 */
const { mutate } = readRepoJson<{ mutate: string[] }>('stryker.config.json');

describe('mutation check on changed lines: scope', () => {
  it.each(['lib/chordUtils.ts', 'lib/chordProParsing.ts', 'lib/songs/stanzas.ts', 'lib/songs/deep/er.ts', 'lib/i18n/index.ts'])(
    'takes %s, as the nightly run does (stryker.config.json is the only list)',
    (file) => {
      expect(inScope(file, mutate)).toBe(true);
    },
  );

  it.each(['lib/songs/serverQueries.ts', 'lib/songs/fetchSong.ts', 'lib/i18n/server.ts'])('honours the `!` exclusion of %s', (file) => {
    expect(inScope(file, mutate)).toBe(false);
  });

  it.each(['lib/auth/redirect.ts', 'lib/songs/README.md', 'testing/unit/tests/lib/songs/stanzas.test.ts', 'app/page.tsx'])(
    'leaves out %s',
    (file) => {
      expect(inScope(file, mutate)).toBe(false);
    },
  );

  it('applies the patterns in order, like Stryker', () => {
    expect(inScope('lib/a.ts', ['!lib/a.ts', 'lib/*.ts'])).toBe(true);
    expect(inScope('lib/a.ts', ['lib/*.ts', '!lib/a.ts'])).toBe(false);
  });
});

describe('mutation check on changed lines: hunks', () => {
  it('takes the new-side lines of every hunk of a patch', () => {
    const patch = ['@@ -3 +3 @@ x', '-a', '+b', '@@ -9,0 +10,3 @@', '+c', '+d', '+e', '@@ -20,2 +24,2 @@'].join('\n');

    expect(changedLines(patch)).toEqual([[3, 3], [10, 12], [24, 25]]);
  });

  it('takes nothing from a hunk that only deletes lines', () => {
    expect(changedLines('@@ -4,3 +3,0 @@\n-a\n-b\n-c')).toEqual([]);
  });

  it('is not fooled by changed code that looks like a hunk header', () => {
    expect(changedLines('@@ -1 +1 @@\n-@@ -1 +50,9 @@\n+@@ -1 +90,9 @@')).toEqual([[1, 1]]);
  });
});

/** A throwaway repository: `develop`, and a work branch that is checked out. */
function scratchRepo() {
  const dir = mkdtempSync(path.join(tmpdir(), 'mutation-changed-'));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', ...args], { cwd: dir, env, encoding: 'utf8' });
  const write = (file: string, lines: string[]) => {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), lines.map((line) => `${line}\n`).join(''));
  };
  const commit = (message: string) => {
    git('add', '-A');
    git('commit', '-q', '-m', message);
  };
  git('init', '-q', '-b', 'develop');
  return { dir, git, write, commit, remove: () => rmSync(dir, { recursive: true, force: true }) };
}

const numbered = (name: string, count = 12) => Array.from({ length: count }, (_, i) => `export const ${name}${i + 1} = ${i + 1};`);
const edit = (lines: string[], ...at: number[]) => lines.map((line, i) => (at.includes(i + 1) ? `${line} // changed` : line));

const SPECIAL = 'lib/songs/[id] (v2), é $HOME;.ts';

describe('mutation check on changed lines: the files of a pull request', () => {
  const repo = scratchRepo();
  let changed: Array<{ file: string; ranges: number[][] }> = [];

  beforeAll(() => {
    for (const [file, name] of [
      ['lib/songs/two.ts', 'two'],
      ['lib/songs/gone.ts', 'gone'],
      ['lib/songs/shrunk.ts', 'shrunk'],
      ['lib/songs/old.ts', 'old'],
      ['lib/songs/moved.ts', 'moved'],
      ['lib/songs/develop-only.ts', 'dev'],
      ['lib/songs/serverQueries.ts', 'server'],
      ['lib/other/outside.ts', 'outside'],
      [SPECIAL, 'special'],
    ]) {
      repo.write(file, numbered(name));
    }
    repo.commit('base');
    repo.git('checkout', '-q', '-b', 'feat/x');

    repo.write('lib/songs/two.ts', edit(numbered('two'), 2, 9, 10));
    rmSync(path.join(repo.dir, 'lib/songs/gone.ts'));
    repo.write('lib/songs/shrunk.ts', numbered('shrunk').slice(0, 8));
    repo.git('mv', 'lib/songs/old.ts', 'lib/songs/renamed.ts');
    repo.write('lib/songs/renamed.ts', edit(numbered('old'), 5));
    repo.git('mv', 'lib/songs/moved.ts', 'lib/songs/moved-only.ts');
    repo.write('lib/songs/added.ts', numbered('added', 3));
    repo.write('lib/songs/serverQueries.ts', edit(numbered('server'), 1));
    repo.write('lib/other/outside.ts', edit(numbered('outside'), 1));
    repo.write(SPECIAL, edit(numbered('special'), 4));
    repo.commit('work');

    // develop moves on and the work branch merges it.
    repo.git('checkout', '-q', 'develop');
    repo.write('lib/songs/develop-only.ts', edit(numbered('dev'), 3));
    repo.commit('someone else');
    repo.git('checkout', '-q', 'feat/x');
    repo.git('merge', '-q', '--no-edit', 'develop');
    // develop moves on once more, not merged.
    repo.git('checkout', '-q', 'develop');
    repo.write('lib/songs/two.ts', edit(numbered('two'), 12));
    repo.commit('later');
    repo.git('checkout', '-q', 'feat/x');

    // Work that is not committed yet counts too (local runs).
    repo.write('lib/songs/untracked.ts', numbered('untracked', 2));

    changed = changedInScope({ cwd: repo.dir, base: 'develop', patterns: mutate });
  });
  afterAll(repo.remove);

  const of = (file: string) => changed.find((entry) => entry.file === file)?.ranges;

  it('lists exactly the changed files in scope', () => {
    expect(changed.map((entry) => entry.file)).toEqual([
      SPECIAL,
      'lib/songs/added.ts',
      'lib/songs/renamed.ts',
      'lib/songs/two.ts',
      'lib/songs/untracked.ts',
    ]);
  });

  it('gives every hunk of a file, as lines of the new file', () => {
    expect(of('lib/songs/two.ts')).toEqual([[2, 2], [9, 10]]);
  });

  it('gives a new file as a whole', () => {
    expect(of('lib/songs/added.ts')).toEqual([[1, 3]]);
    expect(of('lib/songs/untracked.ts')).toEqual([[1, 2]]);
  });

  it('takes only the edited lines of a renamed file, under its new name', () => {
    expect(of('lib/songs/renamed.ts')).toEqual([[5, 5]]);
  });

  it('handles a path with brackets, spaces, a comma, non-ASCII and shell characters', () => {
    expect(of(SPECIAL)).toEqual([[4, 4]]);
  });

  it('does not join hunks when the git settings of a developer ask for it', () => {
    repo.git('config', 'diff.interHunkContext', '20');
    const entries = changedInScope({ cwd: repo.dir, base: 'develop', patterns: mutate });

    expect(entries.find((entry) => entry.file === 'lib/songs/two.ts')?.ranges).toEqual([[2, 2], [9, 10]]);
  });

  it('fails when the base ref does not exist, instead of finding nothing', () => {
    expect(() => changedInScope({ cwd: repo.dir, base: 'origin/nope', patterns: mutate })).toThrow(/origin\/nope/);
  });
});

describe('mutation check on changed lines: what Stryker is asked to mutate', () => {
  it('writes one `path:start-end` range per hunk', () => {
    const plan = planRanges([
      { file: 'lib/songs/a.ts', ranges: [[2, 2], [9, 10]] },
      { file: 'lib/songs/b.ts', ranges: [[1, 3]] },
    ]);

    expect(plan.mutate).toEqual(['lib/songs/a.ts:2-2', 'lib/songs/a.ts:9-10', 'lib/songs/b.ts:1-3']);
    expect(plan.skipped).toEqual([]);
    expect(plan.lines).toBe(6);
  });

  it('escapes the characters Stryker would read as a glob', () => {
    expect(planRanges([{ file: 'lib/songs/[...slug] (a)*?.ts', ranges: [[1, 1]] }]).mutate).toEqual([
      'lib/songs/[[]...slug[]] [(]a[)][*][?].ts:1-1',
    ]);
  });

  it('says so when a file name cannot be written as a Stryker range', () => {
    const plan = planRanges([{ file: 'lib/songs/{a,b}.ts', ranges: [[1, 2]] }]);

    expect(plan.mutate).toEqual([]);
    expect(plan.skipped).toEqual([{ file: 'lib/songs/{a,b}.ts', ranges: [[1, 2]], why: 'file name' }]);
  });

  it('stops at the line limit of a very large pull request and lists what it left out', () => {
    const plan = planRanges(
      [
        { file: 'lib/songs/a.ts', ranges: [[1, 4], [10, 19]] },
        { file: 'lib/songs/b.ts', ranges: [[5, 6]] },
      ],
      { maxLines: 7 },
    );

    expect(plan.mutate).toEqual(['lib/songs/a.ts:1-4', 'lib/songs/a.ts:10-12']);
    expect(plan.lines).toBe(7);
    expect(plan.skipped).toEqual([
      { file: 'lib/songs/a.ts', ranges: [[13, 19]], why: 'line limit' },
      { file: 'lib/songs/b.ts', ranges: [[5, 6]], why: 'line limit' },
    ]);
  });
});

const at = (line: number, column: number, endLine: number, endColumn: number) => ({
  start: { line, column },
  end: { line: endLine, column: endColumn },
});

describe('mutation check on changed lines: reading the Stryker report', () => {
  const report = {
    files: {
      'lib/songs/b.ts': {
        source: 'const a = 1;\nif (a > 0) {\n  go();\n}\n',
        mutants: [
          { status: 'NoCoverage', replacement: '{}', location: at(2, 12, 4, 2) },
          { status: 'Survived', static: false, coveredBy: ['0'], replacement: 'a >= 0', location: at(2, 5, 2, 10) },
          { status: 'Killed', replacement: 'a < 0', location: at(2, 5, 2, 10) },
          { status: 'Timeout', replacement: 'true', location: at(2, 5, 2, 10) },
          { status: 'CompileError', replacement: 'x', location: at(1, 1, 1, 2) },
          { status: 'Ignored', replacement: 'x', location: at(1, 1, 1, 2) },
        ],
      },
      'lib/songs/a.ts': { source: 'x = "é";\r\n', mutants: [{ status: 'Survived', static: true, replacement: '""', location: at(1, 5, 1, 8) }] },
    },
  };

  it('keeps the mutants no test caught, with the code they replaced, in file and line order', () => {
    expect(uncaughtMutants(report).uncaught).toEqual([
      { file: 'lib/songs/a.ts', line: 1, endLine: 1, original: '"é"', mutated: '""', status: 'Survived' },
      { file: 'lib/songs/b.ts', line: 2, endLine: 2, original: 'a > 0', mutated: 'a >= 0', status: 'Survived' },
      { file: 'lib/songs/b.ts', line: 2, endLine: 4, original: '{\n  go();\n}', mutated: '{}', status: 'NoCoverage' },
    ]);
  });

  it('reports a survivor whose code no test ran as without coverage, though Stryker says "Survived"', () => {
    // Stryker 10 then has no coverage data at all: neither `coveredBy` nor `static`.
    const unrun = { files: { 'a.ts': { source: 'x', mutants: [{ status: 'Survived', replacement: 'y', location: at(1, 1, 1, 2) }] } } };

    expect(uncaughtMutants(unrun).uncaught.map((m) => m.status)).toEqual(['NoCoverage']);
  });

  it('counts the mutants that were tested: caught or not, not the invalid or ignored ones', () => {
    expect(uncaughtMutants(report).tested).toBe(5);
  });

  it('refuses a report with a mutant that was never run', () => {
    const pending = { files: { 'a.ts': { source: 'x', mutants: [{ status: 'Pending', replacement: 'y', location: at(1, 1, 1, 2) }] } } };

    expect(() => uncaughtMutants(pending)).toThrow(/Pending/);
  });
});

const mutant = (over: Record<string, unknown> = {}) => ({
  file: 'lib/songs/a.ts',
  line: 3,
  endLine: 3,
  original: 'a > 0',
  mutated: 'a >= 0',
  status: 'Survived',
  ...over,
});

const decode = (html: string) => html.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));

describe('mutation check on changed lines: the step summary', () => {
  const text = summary({ uncaught: [mutant(), mutant({ line: 7, status: 'NoCoverage' })], tested: 9 });
  const rows = text.split('\n').filter((line) => line.startsWith('| <code>'));

  it('tables file:line, original and mutated code, and why it was not caught', () => {
    expect(text).toContain('| File:line | Original | Mutated | Result |');
    expect(rows.map(decode)).toEqual([
      '| <code>lib/songs/a.ts:3</code> | <code>a > 0</code> | <code>a >= 0</code> | survived |',
      '| <code>lib/songs/a.ts:7</code> | <code>a > 0</code> | <code>a >= 0</code> | no coverage |',
    ]);
  });

  it('counts them, says what to do and that equivalent mutants may be ignored', () => {
    expect(text).toContain('**2 of 9 mutants** in the changed lines were not caught');
    expect(text).toMatch(/Add or sharpen a test/);
    expect(text).toMatch(/equivalent mutant.*ignore/i);
  });

  it('keeps code from breaking out of its table cell or turning into Markdown or HTML', () => {
    const hostile = summary({ uncaught: [mutant({ original: 'a || b', mutated: '`</code>` **x** [l](u) @someone\n| y |' })], tested: 1 });
    const row = hostile.split('\n').find((line) => line.startsWith('| <code>'))!;
    const cells = row.replace(/<\/?code>/g, '');

    expect(row.split('|')).toHaveLength(6);
    expect(cells).not.toMatch(/[`*\[\]()<>@]/);
    expect(decode(row)).toContain('<code>`</code>` **x** [l](u) @someone | y |</code>');
  });

  it('shortens long code and a long table, and says how many rows are only in the report', () => {
    const many = summary({ uncaught: Array.from({ length: 130 }, (_, i) => mutant({ line: i + 1, original: 'x'.repeat(500) })), tested: 130 });

    expect(many.split('\n').filter((line) => line.startsWith('| <code>'))).toHaveLength(100);
    expect(many).toContain('30 more');
    expect(many.length).toBeLessThan(40_000);
  });

  it('never shortens a file path: the line number is at its end', () => {
    const file = `lib/songs/${'deep/'.repeat(20)}a.ts`;
    const row = summary({ uncaught: [mutant({ file })], tested: 1 }).split('\n').find((line) => line.startsWith('| <code>'))!;

    expect(decode(row)).toContain(`<code>${file}:3</code>`);
    expect(annotations([mutant({ file })])[0]).toContain(`file=${file},line=3,`);
  });

  it('says all were caught only when mutants were tested', () => {
    expect(summary({ uncaught: [], tested: 4 })).toContain('All 4 mutants in the changed lines were caught');
    expect(summary({ uncaught: [], tested: 0 })).toContain('nothing to mutate');
    expect(summary({ uncaught: [], tested: 0 })).not.toMatch(/caught/);
  });
});

describe('mutation check on changed lines: annotations', () => {
  it('puts a warning on the line of each uncaught mutant', () => {
    expect(annotations([mutant({ endLine: 4 })])).toEqual([
      '::warning file=lib/songs/a.ts,line=3,endLine=4,title=Mutant survived::`a > 0` can become `a >= 0` and no test fails.',
    ]);
    expect(annotations([mutant({ status: 'NoCoverage' })])[0]).toContain('title=Mutant without coverage::');
  });

  it('escapes what would end a workflow command or one of its properties', () => {
    const [line] = annotations([mutant({ file: 'lib/songs/a,b:c%\n.ts', original: '100%', mutated: 'x\n::error::y' })]);

    expect(line).toContain('file=lib/songs/a%2Cb%3Ac%25%0A.ts,');
    expect(line).toContain('`100%25` can become `x ::error::y`');
    expect(line).not.toContain('\n');
  });

  it('stops at ten and says that the summary has the rest', () => {
    const lines = annotations(Array.from({ length: 25 }, (_, i) => mutant({ line: i + 1 })));

    expect(lines.filter((line) => line.startsWith('::warning'))).toHaveLength(10);
    expect(lines.at(-1)).toContain('15 more');
  });
});

describe('mutation check on changed lines: a run', () => {
  const CONFIG = {
    testRunner: 'vitest',
    mutate: ['lib/anchor.ts', 'lib/songs/**/*.ts', '!lib/songs/serverQueries.ts'],
    thresholds: { high: 90, low: 80, break: 80 },
    concurrency: 3,
  };
  const repos: Array<ReturnType<typeof scratchRepo>> = [];
  afterAll(() => repos.forEach((repo) => repo.remove()));

  function branch(files: Record<string, string[]>) {
    const repo = scratchRepo();
    repos.push(repo);
    repo.write('stryker.config.json', [JSON.stringify(CONFIG)]);
    repo.write('.gitignore', ['reports/', 'out/']);
    repo.write('lib/anchor.ts', ['export const anchor = 1;']);
    repo.write('lib/songs/a.ts', numbered('a'));
    repo.commit('base');
    repo.git('checkout', '-q', '-b', 'feat/x');
    for (const [file, lines] of Object.entries(files)) repo.write(file, lines);
    repo.write('out/.keep', []);
    repo.commit('work');
    return repo;
  }

  type Config = typeof CONFIG & { reporters: string[]; jsonReporter: { fileName: string }; allowEmpty: boolean };
  const survivor = { status: 'Survived', static: false, coveredBy: ['0'], replacement: '0', location: at(2, 19, 2, 20) };
  /** What Stryker writes when no test ran any mutated code: no coverage data at all. */
  const unrun = { status: 'Survived', replacement: '0', location: at(2, 19, 2, 20) };

  /** Stands in for Stryker: reads the config it is given and writes the JSON report it asks for. */
  function fakeStryker(repo: ReturnType<typeof scratchRepo>, outcomes: Array<{ code: number; mutants?: unknown[] }>) {
    const configs: Config[] = [];
    const runStryker = (configFile: string) => {
      const config = JSON.parse(readFileSync(path.join(repo.dir, configFile), 'utf8')) as Config;
      const { code, mutants } = outcomes[configs.length];
      configs.push(config);
      if (mutants) {
        const files = { 'lib/songs/a.ts': { source: numbered('a').join('\n'), mutants } };
        repo.write(config.jsonReporter.fileName, [JSON.stringify({ files })]);
      }
      return code;
    };
    return { configs, runStryker };
  }

  function check(repo: ReturnType<typeof scratchRepo>, runStryker: (configFile: string) => number) {
    const out: string[] = [];
    const summaryFile = path.join(repo.dir, 'out/summary.md');
    const code = runCheck({ cwd: repo.dir, base: 'develop', runStryker, log: (line: string) => out.push(line), env: { GITHUB_ACTIONS: 'true', GITHUB_STEP_SUMMARY: summaryFile } });
    return { code, out: out.join('\n'), summary: existsSync(summaryFile) ? readFileSync(summaryFile, 'utf8') : '' };
  }

  it('does not start Stryker when no line in scope changed', () => {
    const repo = branch({ 'docs/x.md': ['x'] });
    const { configs, runStryker } = fakeStryker(repo, []);

    const result = check(repo, runStryker);

    expect(result.code).toBe(0);
    expect(configs).toHaveLength(0);
    expect(result.summary).toContain('nothing to mutate');
  });

  it('mutates the changed lines only, with the break value off, and passes with a survivor', () => {
    const repo = branch({ 'lib/songs/a.ts': edit(numbered('a'), 2) });
    const { configs, runStryker } = fakeStryker(repo, [{ code: 0, mutants: [survivor] }]);

    const result = check(repo, runStryker);

    expect(result.code).toBe(0);
    expect(configs).toHaveLength(1);
    expect(configs[0].mutate).toEqual(['lib/songs/a.ts:2-2']);
    expect(configs[0].thresholds).toEqual({ high: 90, low: 80, break: null });
    expect(configs[0].testRunner).toBe('vitest');
    expect(configs[0].reporters).toEqual(expect.arrayContaining(['html', 'json']));
    expect(configs[0].jsonReporter.fileName).toBe('reports/mutation-pr/mutation.json');
    expect(result.summary).toContain('**1 of 1 mutants**');
    expect(result.out).toContain('::warning file=lib/songs/a.ts,line=2,');
    expect(result.out).toContain('lib/songs/a.ts:2  survived  `2` -> `0`');
  });

  it('fails visibly when Stryker fails, and never calls that all caught', () => {
    const repo = branch({ 'lib/songs/a.ts': edit(numbered('a'), 2) });
    // A report of an earlier run must not be read as the result of this one.
    repo.write('reports/mutation-pr/mutation.json', [JSON.stringify({ files: {} })]);
    const { runStryker } = fakeStryker(repo, [{ code: 1 }]);

    const result = check(repo, runStryker);

    expect(result.code).toBe(1);
    expect(result.summary).toMatch(/Stryker failed/);
    expect(result.summary).not.toMatch(/were caught|nothing to mutate/);
  });

  it('runs again with tests of an in-scope file when no test imports the changed ones', () => {
    // Stryker stops without a report when its initial run finds no test at all.
    const repo = branch({ 'lib/songs/a.ts': edit(numbered('a'), 2) });
    const { configs, runStryker } = fakeStryker(repo, [{ code: 0 }, { code: 0, mutants: [unrun] }]);

    const result = check(repo, runStryker);

    expect(result.code).toBe(0);
    expect(configs).toHaveLength(2);
    // A range of zero width: its tests join the run, but nothing in it is mutated.
    expect(configs[1].mutate).toEqual(['lib/songs/a.ts:2-2', 'lib/anchor.ts:1:0-1:0']);
    expect(configs.map((config) => config.allowEmpty)).toEqual([true, false]);
    expect(result.summary).toContain('**1 of 1 mutants**');
    expect(result.out).toContain('lib/songs/a.ts:2  no coverage');
    expect(result.summary).toContain('| no coverage |');
  });

  it('fails when there is still no report, and does not read the one of an earlier run', () => {
    const repo = branch({ 'lib/songs/a.ts': edit(numbered('a'), 2) });
    repo.write('reports/mutation-pr/mutation.json', [JSON.stringify({ files: {} })]);
    const { runStryker } = fakeStryker(repo, [{ code: 0 }, { code: 0 }]);

    const result = check(repo, runStryker);

    expect(result.code).toBe(1);
    expect(result.summary).toMatch(/Stryker failed/);
  });

  it('says what it mutates and what it left out before Stryker starts, so a timeout still shows it', () => {
    const repo = branch({ 'lib/songs/big.ts': numbered('big', 400) });
    let seen = '';
    const result = check(repo, () => {
      seen = readFileSync(path.join(repo.dir, 'out/summary.md'), 'utf8');
      return 1;
    });

    expect(result.code).toBe(1);
    expect(seen).toContain('300 changed lines');
    expect(seen).toMatch(/Skipped.*line limit/s);
    expect(decode(seen)).toContain('lib/songs/big.ts:301-400');
  });

  it('keeps the list of skipped lines short enough for a step summary', () => {
    const many = Object.fromEntries(Array.from({ length: 70 }, (_, i) => [`lib/songs/{a,b}${i}.ts`, ['x']]));
    const repo = branch(many);

    const result = check(repo, () => 1);

    expect(result.summary.split('\n').filter((line) => line.startsWith('- <code>'))).toHaveLength(50);
    expect(result.summary).toContain('and 20 more');
  });

  it('names a file it cannot check, also when the run ends after --plan', () => {
    const repo = branch({ 'lib/songs/{a,b}.ts': numbered('c', 2) });
    const summaryFile = path.join(repo.dir, 'out/summary.md');

    const code = runCheck({ cwd: repo.dir, base: 'develop', planOnly: true, log: () => {}, env: { GITHUB_STEP_SUMMARY: summaryFile } });

    expect(code).toBe(0);
    expect(decode(readFileSync(summaryFile, 'utf8'))).toMatch(/Skipped, not checked[\s\S]*lib\/songs\/\{a,b\}\.ts:1-2.*file name/);
  });

  /** The command as the workflow runs it. */
  function cli(repo: ReturnType<typeof scratchRepo>, ...args: string[]) {
    const summaryFile = path.join(repo.dir, 'out/summary.md');
    const { status } = spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts/cicd/lib/mutationChanged.mjs'), ...args], {
      cwd: repo.dir,
      env: { ...process.env, GITHUB_OUTPUT: path.join(repo.dir, 'out/output'), GITHUB_STEP_SUMMARY: summaryFile },
    });
    return { status, summary: existsSync(summaryFile) ? readFileSync(summaryFile, 'utf8') : '' };
  }

  it('exits with 1 when the base branch is missing', () => {
    const result = cli(branch({ 'lib/songs/a.ts': edit(numbered('a'), 2) }), '--plan', '--base', 'origin/nope');

    expect(result.status).toBe(1);
    expect(result.summary).toContain('could not run');
  });

  it('exits with 1 when Stryker is killed and has no exit code', () => {
    const repo = branch({ 'lib/songs/a.ts': edit(numbered('a'), 2) });
    const report = JSON.stringify(JSON.stringify({ files: {} }));
    repo.write('node_modules/@stryker-mutator/core/bin/stryker.js', [
      `require('node:fs').writeFileSync('reports/mutation-pr/mutation.json', ${report});`,
      "process.kill(process.pid, 'SIGKILL');",
    ]);

    const result = cli(repo, '--base', 'develop');

    expect(result.status).toBe(1);
    expect(result.summary).toMatch(/Stryker failed/);
  });

  it('answers --plan from git alone, for the workflow to skip the install', () => {
    const plan = (files: Record<string, string[]>) => {
      const repo = branch(files);
      expect(cli(repo, '--plan', '--base', 'develop').status).toBe(0);
      return readFileSync(path.join(repo.dir, 'out/output'), 'utf8');
    };

    expect(plan({ 'docs/x.md': ['x'] })).toBe('mutate=false\n');
    expect(plan({ 'lib/songs/a.ts': edit(numbered('a'), 2) })).toBe('mutate=true\n');
  });
});

describe('mutation check on changed lines: npm script and workflow', () => {
  const exists = workflowExists('mutation-pr.yml');
  const wf = exists ? loadWorkflow('mutation-pr.yml') : undefined;
  const job = Object.values(wf?.jobs ?? {})[0];
  const steps = job?.steps ?? [];
  const runs = steps.map((step) => step.run ?? '').filter(Boolean);

  it('offers npm run test:mutation:changed, against origin/develop by default', () => {
    const { scripts } = readRepoJson<{ scripts: Record<string, string> }>('package.json');

    expect(scripts['test:mutation:changed']).toBe('node scripts/cicd/lib/mutationChanged.mjs');
    expect(readRepoFile('scripts/cicd/lib/mutationChanged.mjs')).toContain("'origin/develop'");
  });

  it('runs on pull requests into develop only, never with pull_request_target', () => {
    expect(Object.keys(wf?.on ?? {})).toEqual(['pull_request']);
    expect(triggerBranches(wf!, 'pull_request')).toEqual(['develop']);
    // The scope lives in stryker.config.json alone: no paths filter that would drift from it.
    expect(wf?.on.pull_request).not.toHaveProperty('paths');
  });

  it('reads the repository only: no secret, no token in a script, no ${{ }} inside run', () => {
    expect(wf?.permissions).toEqual({ contents: 'read' });
    expect(Object.values(wf!.jobs).every((j) => j.permissions === undefined && j.environment === undefined)).toBe(true);
    expect(wf?.raw).not.toMatch(/secrets\.|github\.token/);
    for (const run of runs) expect(run).not.toContain('${{');
  });

  it('pins every action to a full commit SHA', () => {
    const refs = wf ? actionRefs(wf) : [];

    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) expect(isPinnedToSha(ref), ref).toBe(true);
  });

  it('is bounded: a timeout, and a newer push cancels the run of the same pull request', () => {
    expect((job as { 'timeout-minutes'?: number } | undefined)?.['timeout-minutes']).toBeLessThanOrEqual(30);
    expect(wf?.raw).toMatch(/group: mutation-pr-\$\{\{ github\.event\.pull_request\.number \}\}\n\s*cancel-in-progress: true/);
  });

  it('compares the head of the pull request with the current base branch, with full history', () => {
    const checkout = steps.find((step) => step.uses?.startsWith('actions/checkout@'));

    expect(checkout?.with).toMatchObject({ ref: '${{ github.event.pull_request.head.sha }}', 'fetch-depth': 0, 'persist-credentials': false });
    const env = steps.filter((step) => step.run?.includes('mutation')).map((step) => step.env?.MUTATION_BASE);
    expect(env).toEqual(['origin/${{ github.base_ref }}', 'origin/${{ github.base_ref }}']);
  });

  it('plans first, and installs and runs only when there is something to mutate', () => {
    expect(runs).toEqual(['node scripts/cicd/lib/mutationChanged.mjs --plan', 'npm ci', 'npm run test:mutation:changed']);
    const guard = "steps.plan.outputs.mutate == 'true'";
    expect(steps.find((step) => step.run?.includes('--plan'))?.id).toBe('plan');
    expect(steps.find((step) => step.run === 'npm ci')?.if).toBe(guard);
    expect(steps.find((step) => step.run === 'npm run test:mutation:changed')?.if).toBe(guard);
  });

  it('touches the npm cache only when it installs: a run without npm ci would save an empty one', () => {
    const setups = steps.filter((step) => step.uses?.startsWith('actions/setup-node@'));

    expect(setups.map((step) => step.with)).toEqual([
      { 'node-version': 22, 'package-manager-cache': false },
      { 'node-version': 22, cache: 'npm' },
    ]);
    expect(setups.map((step) => step.if)).toEqual([undefined, "steps.plan.outputs.mutate == 'true'"]);
  });

  it('skips a branch from before this check: its head does not have the script yet', () => {
    expect(steps.find((step) => step.id === 'plan')?.if).toBe("hashFiles('scripts/cicd/lib/mutationChanged.mjs') != ''");
  });

  it('lets a real failure show: no step swallows it', () => {
    expect(wf?.raw).not.toMatch(/continue-on-error|\|\| true/);
  });

  it('uploads the HTML report, also after a failure', () => {
    const upload = steps.find((step) => step.uses?.startsWith('actions/upload-artifact@'));

    expect(upload?.with).toMatchObject({ path: 'reports/mutation-pr/', 'retention-days': 14 });
    expect(upload?.if).toBe("always() && steps.plan.outputs.mutate == 'true'");
  });

  it('is not a required status check', () => {
    for (const ruleset of ['develop', 'main']) {
      for (const name of Object.keys(wf?.jobs ?? { missing: 0 })) expect(readRepoFile(`.github/rulesets/${ruleset}.json`)).not.toContain(name);
    }
  });
});
