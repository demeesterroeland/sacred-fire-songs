// Chore 10.1.12 (#732): TESTING.md is the one test guide, and it must match the repo.
// The guide and its detail file may only name folders, files, npm scripts and CI jobs that exist.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadWorkflow } from '../../../support/workflowContract';

const ROOT = path.resolve(__dirname, '../../../..');
const GUIDE = 'TESTING.md';
const RULES = 'testing/test-rules.md';

const read = (rel: string) => (existsSync(path.join(ROOT, rel)) ? readFileSync(path.join(ROOT, rel), 'utf8') : '');

/** Tracked and new (not ignored) files, plus every folder above them. */
const repoPaths = (() => {
  const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
    .split('\0')
    .filter(Boolean);
  const all = new Set(files);
  for (const file of files) for (let dir = path.posix.dirname(file); dir !== '.'; dir = path.posix.dirname(dir)) all.add(dir);
  return [...all];
})();

const FENCE = /^```[^\n]*\n([\s\S]*?)^```/gm;

/** Fenced code blocks and inline code spans: the places where the guide names things exactly. */
function codeOf(markdown: string): string[] {
  const blocks = [...markdown.matchAll(FENCE)].map((m) => m[1]);
  const spans = [...markdown.replace(FENCE, '').matchAll(/`([^`\n]+)`/g)].map((m) => m[1]);
  return [...blocks, ...spans];
}

const FILE_NAME = /\.(ts|tsx|js|mjs|json|ya?ml|md|sql|sh|bats|feature|txt|html|xml|example)$/;

function namedPaths(markdown: string): string[] {
  const tokens = codeOf(markdown)
    .flatMap((code) => code.split(/[\s"'`()=|]+/))
    .map((token) => token.replace(/^\.\//, '').replace(/[.,;:]+$/, '').replace(/:\d+$/, '').replace(/\/$/, ''))
    .filter((token) => token && !token.includes('://') && !/^([-@$#]|origin\/)/.test(token))
    .filter((token) => token.includes('/') || FILE_NAME.test(token) || /^\.(env|github|stryker)/.test(token));
  return [...new Set(tokens)];
}

function linkTargets(markdown: string): string[] {
  return [...markdown.replace(FENCE, '').matchAll(/\]\(([^)\s]+)\)/g)]
    .map((m) => decodeURIComponent(m[1].split('#')[0]))
    .filter((target) => target && !target.includes(':'));
}

/** The `#anchor` GitHub gives each heading. */
const headingAnchors = (markdown: string) =>
  [...markdown.replace(FENCE, '').matchAll(/^#{1,6} (.+)$/gm)].map((m) => m[1].trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-'));

/** Links to a heading that is not there, in this document or in another one. */
function brokenAnchors(markdown: string, readTarget: (target: string) => string): string[] {
  return [...markdown.replace(FENCE, '').matchAll(/\]\(([^)\s:#]*)#([^)\s]+)\)/g)]
    .filter(([, target, anchor]) => !headingAnchors(target ? readTarget(target) : markdown).includes(anchor))
    .map(([, target, anchor]) => `${target}#${anchor}`);
}

function namedScripts(markdown: string): string[] {
  const found = new Set<string>();
  for (const code of codeOf(markdown)) {
    for (const m of code.matchAll(/\bnpm (?:run )?([A-Za-z][\w:-]*)/g)) if (!['ci', 'install', 'run'].includes(m[1])) found.add(m[1]);
    for (const token of code.split(/\s+/)) if (/^(test|docs|db|seed):[\w:-]+$/.test(token)) found.add(token);
  }
  return [...found];
}

/** `*`, `**`, `{a,b}` and `<placeholder>` in a named path. */
function globRegExp(glob: string): RegExp {
  const source = glob.replace(/\*\*\/|\*|<[^>]*>|\{([^}]*)\}|[.+?^$()|[\]\\]/g, (match, group: string | undefined) => {
    if (match === '**/') return '(?:.*/)?';
    if (match === '*') return '[^/]*';
    if (match.startsWith('<')) return '[^/]+';
    if (group !== undefined) return `(?:${group.split(',').join('|')})`;
    return `\\${match}`;
  });
  return new RegExp(`^${source}$`);
}

const isIgnored = (rel: string) => [rel, `${rel}/`].some((p) => spawnSync('git', ['check-ignore', '-q', p], { cwd: ROOT }).status === 0);

/** A path exists when it is in the repo, or is generated output that git ignores. */
function pathExists(named: string): boolean {
  const bare = !named.includes('/');
  const candidates = bare ? repoPaths.map((p) => path.posix.basename(p)) : repoPaths;
  if (/[*<{]/.test(named)) return candidates.some((p) => globRegExp(named).test(p));
  return existsSync(path.join(ROOT, named)) || (bare && candidates.includes(named)) || isIgnored(named);
}

const scripts = () => (JSON.parse(read('package.json')) as { scripts: Record<string, string> }).scripts;
const missingPaths = (markdown: string) => namedPaths(markdown).filter((p) => !pathExists(p));
const missingScripts = (markdown: string) => namedScripts(markdown).filter((name) => !Object.hasOwn(scripts(), name));

describe('the checks of the test guide can fail', () => {
  const stale = [
    'Tests live in `testing/unit/doc/` and `testing/scripts/*.bats`, see [the matrix](testing/e2e/docs/nothing.md).',
    '```bash',
    'npm run test:unit',
    'k6 run testing/performance/tests/load.js',
    '```',
    '`testing/bdd/features/<domain>/*.spec.ts` and `no-such-config.json`',
  ].join('\n');

  it('reports a folder, a file, a glob and an npm script that do not exist', () => {
    expect(missingPaths(stale)).toEqual([
      'testing/performance/tests/load.js',
      'testing/unit/doc',
      'testing/scripts/*.bats',
      'testing/bdd/features/<domain>/*.spec.ts',
      'no-such-config.json',
    ]);
    expect(linkTargets(stale)).toEqual(['testing/e2e/docs/nothing.md']);
    expect(missingScripts(stale)).toEqual(['test:unit']);
  });

  it('reports a link to a heading that does not exist', () => {
    const linked = '## Run `it`, now\n[a](#run-it-now) [b](#gone) [c](other.md#there) [d](other.md#gone)';
    expect(brokenAnchors(linked, () => '# There')).toEqual(['#gone', 'other.md#gone']);
  });

  it('accepts real paths, globs, placeholders and ignored output', () => {
    const real = '`testing/unit/tests/**/*.test.{ts,tsx,mjs}` `testing/bdd/features/<domain>/` `*.property.test.ts` `reports/coverage/` `testing/e2e/.auth/` `npm test`';
    expect(namedPaths(real)).toHaveLength(5);
    expect(missingPaths(real)).toEqual([]);
    expect(missingScripts(real)).toEqual([]);
  });
});

describe('TESTING.md matches the repo (#732)', () => {
  it('names the test folders and scripts, so the checks below do not run on an empty list', () => {
    expect(namedPaths(read(GUIDE))).toEqual(
      expect.arrayContaining(['testing/unit/tests', 'testing/contracts/vitest', 'testing/bdd/features', 'testing/e2e/tests', 'supabase/tests/database']),
    );
    expect(namedScripts(read(GUIDE))).toEqual(
      expect.arrayContaining(['test', 'test:bdd:unit', 'test:bdd:seed', 'test:db', 'test:scripts', 'test:e2e', 'lint', 'typecheck']),
    );
    expect(linkTargets(read(GUIDE))).toContain(RULES);
    expect(namedPaths(read(RULES)).length).toBeGreaterThan(5);
  });

  it.each([GUIDE, RULES])('%s names only folders and files that exist', (doc) => {
    expect(missingPaths(read(doc))).toEqual([]);
    const broken = linkTargets(read(doc)).filter((target) => !existsSync(path.join(ROOT, path.dirname(doc), target)));
    expect(broken).toEqual([]);
    expect(brokenAnchors(read(doc), (target) => read(path.posix.join(path.posix.dirname(doc), target)))).toEqual([]);
  });

  it.each([GUIDE, RULES])('%s names only npm scripts that exist', (doc) => {
    expect(missingScripts(read(doc))).toEqual([]);
  });

  // The CI table has one row per job: | `workflow.yml` | `job` | … |
  const jobRows = () => [...read(GUIDE).matchAll(/^\| `([\w-]+\.yml)` \| `([\w-]+)` \|/gm)].map((m) => ({ workflow: m[1], job: m[2] }));

  it('lists every job of ci.yml and e2e.yml in the CI table', () => {
    for (const workflow of ['ci.yml', 'e2e.yml']) {
      const listed = jobRows().filter((row) => row.workflow === workflow).map((row) => row.job);
      expect(listed.sort(), workflow).toEqual(Object.keys(loadWorkflow(workflow).jobs).sort());
    }
  });

  it('names only CI jobs that exist', () => {
    const rows = jobRows();
    expect(rows.length).toBeGreaterThan(10);
    const unknown = rows.filter(({ workflow, job }) => !(job in loadWorkflow(workflow).jobs));
    expect(unknown).toEqual([]);
  });
});

const TEST_HOMES = ['testing/unit', 'testing/contracts', 'testing/bdd', 'testing/fixtures', 'testing/support', 'testing/performance', 'testing/e2e', 'supabase/tests'];

/** Splits at headings; a `#` line inside a code block is not a heading. */
function sections(markdown: string): string[] {
  const out = [''];
  let fenced = false;
  for (const line of markdown.split('\n')) {
    if (line.startsWith('```')) fenced = !fenced;
    if (!fenced && /^#{1,6} /.test(line)) out.push('');
    out[out.length - 1] += `${line}\n`;
  }
  return out;
}

/**
 * A document describes the test layout when it draws a tree of `testing/` or `testing/e2e/`, or when one section names most of
 * the test folders. Naming single test files (as the design document does) is not a layout.
 */
function describesTestLayout(markdown: string): boolean {
  const drawsTree = [...markdown.matchAll(FENCE)].some((m) => /^[\s│├└─]*(testing|e2e)\/\s*(#.*)?$/m.test(m[1]));
  return drawsTree || sections(markdown).some((section) => {
    const folders = namedPaths(section).filter((p) => !FILE_NAME.test(p));
    return TEST_HOMES.filter((home) => folders.some((p) => p === home || p.startsWith(`${home}/`))).length >= 5;
  });
}

/** History keeps what was true then. */
const HISTORY = /^(docs\/logbook\/|docs\/plans\/|\.brain\/|CHANGELOG\.md$)|\/changelog\.d\//;

describe('one source of truth for the test layout (#732)', () => {
  it('recognises a tree and a folder list, but not a list of test files', () => {
    expect(describesTestLayout('```\ntesting/\n├── unit/\n```')).toBe(true);
    expect(describesTestLayout('```\n.\n├── testing/\n│   ├── unit/\n```')).toBe(true);
    expect(describesTestLayout('```\ne2e/   # specs\n  tests/\n```')).toBe(true);
    expect(describesTestLayout('`testing/unit/tests/` `testing/bdd/` `testing/fixtures/` `testing/e2e/tests/` `supabase/tests/database/`')).toBe(true);
    expect(describesTestLayout('`testing/unit/tests/a.test.ts` `testing/bdd/features/x/a.feature` `testing/support/a.ts` `testing/e2e/tests/a/a.spec.ts` `supabase/tests/database/a.test.sql`')).toBe(false);
  });

  it('TESTING.md describes the layout', () => {
    expect(describesTestLayout(read(GUIDE))).toBe(true);
  });

  it('no other markdown file describes it in full', () => {
    const others = repoPaths.filter((p) => p.endsWith('.md') && p !== GUIDE && !HISTORY.test(p) && existsSync(path.join(ROOT, p)));
    expect(others.length).toBeGreaterThan(20);
    expect(others.filter((p) => describesTestLayout(read(p)))).toEqual([]);
  });

  it.each([
    ['testing/README.md', '../TESTING.md'],
    ['testing/e2e/README.md', '../../TESTING.md'],
  ])('%s points to TESTING.md', (readme, target) => {
    expect(linkTargets(read(readme))).toContain(target);
  });
});
