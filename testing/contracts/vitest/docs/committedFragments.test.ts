import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FRAGMENT_DIR, isChangelogFragmentName, parseChangelogFragment } from '../../../../scripts/docs/lib/changelog.mjs';
import { addProgressBullets, addStoryRows, parseStoryFragment } from '../../../../scripts/docs/lib/stories.mjs';

// #791: a malformed fragment must fail CI on the PR that adds it, not `npm run docs:release` weeks later.

const ROOT = process.cwd();

function fragmentsIn(dirName: string): string[] {
  const found: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (dir.endsWith(`/${dirName}`) && isChangelogFragmentName(name)) found.push(relative(ROOT, p));
    }
  };
  walk(join(ROOT, 'docs'));
  return found.sort();
}

function parseErrors(paths: string[], parse: (text: string, name: string) => unknown): string[] {
  const errors: string[] = [];
  for (const rel of paths) {
    try {
      parse(readFileSync(join(ROOT, rel), 'utf8'), rel);
    } catch (err) {
      errors.push((err as Error).message);
    }
  }
  return errors;
}

describe('committed docs fragments', () => {
  it('every changelog fragment under docs/**/changelog.d parses', () => {
    expect(parseErrors(fragmentsIn(FRAGMENT_DIR), parseChangelogFragment)).toEqual([]);
  });

  it('every story fragment under docs/logbook/stories.d parses', () => {
    expect(parseErrors(fragmentsIn('stories.d'), parseStoryFragment)).toEqual([]);
  });

  // #852: a fragment can parse and still not fit the documents, which only showed at the release.
  it('every story fragment can be folded into the story tables and the design document', () => {
    const fragments = fragmentsIn('stories.d').map((rel) => parseStoryFragment(readFileSync(join(ROOT, rel), 'utf8'), rel));
    const doc = (rel: string) => readFileSync(join(ROOT, rel), 'utf8');
    expect(() => addStoryRows(doc('docs/logbook/epic&user stories.md'), fragments)).not.toThrow();
    expect(() => addProgressBullets(doc('docs/design/application-analysis&design.md'), fragments)).not.toThrow();
  });
});
