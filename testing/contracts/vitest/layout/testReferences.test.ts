// Chore 10.1.19 (#903): a comment or current document that names a test file names one that exists.
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { referenceExists, testReferences } from '../../../support/testReferences';

const ROOT = resolve(__dirname, '../../../..');

/** History and applied migrations are never rewritten; binary files hold no references. */
const NOT_CHECKED =
  /^(?:docs\/(?:logbook|plans|ux-research|design\/adr)\/|\.brain\/|supabase\/migrations\/|CHANGELOG\.md$)|\/changelog\.d\/|\.(?:png|jpe?g|webp|gif|svg|ico|pdf|mp3|webm|woff2?|ttf)$/;

/** This file holds the examples of the check and the list below, so it cannot check itself. */
const SELF = 'testing/contracts/vitest/layout/testReferences.test.ts';

/** Names that are not meant to exist. Only the listed names of the listed file; an unused entry fails. */
const MADE_UP: Record<string, { reason: string; names: string[] }> = {
  'testing/contracts/vitest/assertions/vacuousAssertions.test.ts': {
    reason: 'example files for the assertion scanner',
    names: ['a.spec.ts', 'a.test.ts', 'a.test.tsx', 'testing/e2e/tests/a.spec.ts'],
  },
  'testing/contracts/vitest/ci/tddTrail.test.ts': {
    reason: 'example commit file list',
    names: ['testing/unit/tests/a.test.ts'],
  },
  'testing/contracts/vitest/docs/testingGuide.test.ts': {
    reason: 'examples of stale and real names in a document',
    names: ['testing/e2e/docs/nothing.md', 'testing/unit/tests/a.test.ts', 'testing/bdd/features/x/a.feature', 'testing/support/a.ts', 'testing/e2e/tests/a/a.spec.ts', 'supabase/tests/database/a.test.sql'],
  },
  'testing/contracts/vitest/layout/bdd-domains.test.ts': {
    reason: 'examples of file names the naming rule refuses or accepts',
    names: ['validation-1.feature', 'validation-round-one.feature', 'validation-round-two.steps.ts', 'round-two-layout.spec.ts', 'validationRound3Review.test.tsx', 'validationRound4.test.ts', 'ux-v2-header.spec.ts', 'review-2.feature', 'headerRepro.test.ts', 'roundSongCount.test.ts', 'suggestionReview.test.ts', 'form-validation.spec.ts', 'reproducibleBuild.test.ts', 'playlistOneTimeLink.test.ts'],
  },
  'testing/contracts/vitest/layout/cleanup.test.ts': {
    reason: 'removed documents that must stay removed, and an example list',
    names: ['testing/e2e/doc/e2e-overview.md', 'testing/e2e/doc/test-matrix.md', 'testing/e2e/docs/e2e-overview.md', 'testing/e2e/docs/test-matrix.md', 'docs/testing/e2e-test-overview.md'],
  },
  'testing/contracts/vitest/layout/e2eTraceability.test.ts': {
    reason: 'in-memory feature and spec files',
    names: ['demo.feature', 'demo/demo.spec.ts', 'testing/e2e/tests/demo/demo.spec.ts', 'one.feature', 'two.feature', 'demo.spec.ts', 'feature.feature', 'rule.feature', 'outline.feature', 'roles.spec.ts', 'examples.feature', 'testing/e2e/tests/demo.spec.ts'],
  },
  'testing/bdd/steps/cicd/e2e-traceability.steps.ts': {
    reason: 'in-memory feature and spec files',
    names: ['testing/bdd/features/demo.feature', 'testing/e2e/tests/demo.spec.ts'],
  },
  'testing/bdd/steps/cicd/pending-ratchet.steps.ts': {
    reason: 'example feature in a fake report',
    names: ['testing/bdd/features/example.feature'],
  },
  // TODO (#903): remove both entries when PR #901, which corrects this path, is in develop.
  'scripts/db/export-random-seed.mjs': {
    reason: 'corrected by PR #901',
    names: ['testing/bdd/features/song.feature'],
  },
  'supabase/seeds/03_songs_random_generated.sql': {
    reason: 'corrected by PR #901',
    names: ['testing/bdd/features/song.feature'],
  },
};

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  cwd: ROOT,
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
})
  .split('\0')
  .filter(Boolean)
  .filter((file) => lstatSync(resolve(ROOT, file), { throwIfNoEntry: false })?.isFile());
const known = new Set(files);

const missing = files
  .filter((file) => file !== SELF && !NOT_CHECKED.test(file))
  .flatMap((file) =>
    testReferences(file, readFileSync(resolve(ROOT, file), 'utf8'))
      .filter(({ path }) => !referenceExists(path, known))
      .map(({ line, path }) => ({ file, line, path })),
  );

const isMadeUp = ({ file, path }: { file: string; path: string }) => MADE_UP[file]?.names.includes(path) ?? false;

describe('references to test files', () => {
  it('name files that exist', () => {
    expect(missing.filter((ref) => !isMadeUp(ref)).map((ref) => `${ref.file}:${ref.line}: ${ref.path}`)).toEqual([]);
  });

  it('keeps only the exceptions that are still needed', () => {
    const unused = Object.entries(MADE_UP).flatMap(([file, { names }]) =>
      names.filter((name) => !missing.some((ref) => ref.file === file && ref.path === name)).map((name) => `${file}: ${name}`),
    );
    expect(unused).toEqual([]);
  });
});

describe('what counts as a reference to a test file', () => {
  const paths = (text: string, file = 'a.md') => testReferences(file, text).map((ref) => ref.path);

  it('reads full paths, relative links and short names, with the line', () => {
    expect(testReferences('a.md', 'x\nsee `testing/e2e/tests/a.spec.ts` and [m](../../testing/fixtures/b.sql).')).toEqual([
      { line: 2, path: 'testing/e2e/tests/a.spec.ts' },
      { line: 2, path: 'testing/fixtures/b.sql' },
    ]);
    expect(paths('e2e/tests/a.spec.ts, docs/testing/b.feature, c.test.tsx(x), reader/d.steps.ts, e.property.test.ts.')).toEqual([
      'e2e/tests/a.spec.ts',
      'docs/testing/b.feature',
      'c.test.tsx',
      'reader/d.steps.ts',
      'e.property.test.ts',
    ]);
  });

  it('leaves globs, placeholders, folders and bare extensions alone', () => {
    expect(paths('`*.property.test.ts` `testing/unit/tests/**/*.test.{ts,tsx}` `<name>.feature` testing/bdd/ `.spec.ts`')).toEqual([]);
  });

  it('does not read a property named feature in source code as a file', () => {
    expect(paths('return tabs.filter((t) => !t.feature);', 'lib/a.ts')).toEqual([]);
    expect(paths('// see song.feature', 'lib/a.ts')).toEqual(['song.feature']);
    expect(paths("const spec = 'song.feature';", 'lib/a.ts')).toEqual(['song.feature']);
  });

  it('skips changelog rows and changelog comments of feature headers', () => {
    expect(paths('| **1.2** | Nov 1 | added a.spec.ts |')).toEqual([]);
    expect(paths('# 1.2 | Nov 1, 2026 | added a.spec.ts', 'a.feature')).toEqual([]);
    expect(paths('#   1.5 – Nov 1, 2026 – added a.spec.ts', 'a.feature')).toEqual([]);
  });

  it('wants a full path to match exactly and a short name to end a real path', () => {
    const files = new Set(['testing/unit/tests/lib/a.test.ts']);
    expect(referenceExists('a.test.ts', files)).toBe(true);
    expect(referenceExists('lib/a.test.ts', files)).toBe(true);
    expect(referenceExists('testing/unit/tests/lib/a.test.ts', files)).toBe(true);
    expect(referenceExists('testing/unit/tests/a.test.ts', files)).toBe(false);
    expect(referenceExists('ib/a.test.ts', files)).toBe(false);
  });
});
