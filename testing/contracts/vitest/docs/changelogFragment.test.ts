import { describe, expect, it } from 'vitest';
import { bumpVersion, isChangelogFragmentName, parseChangelogFragment } from '../../../../scripts/docs/lib/changelog.mjs';

// Changelog fragments (#670): a work branch adds docs/<area>/changelog.d/<issue>-<slug>.md with the target file,
// a date and a description and NO version number. Spec: testing/bdd/features/docs/docs-fragments.feature.

const FRAGMENT = `---
file: docs/design/application-analysis&design.md
date: 2026-12-05
---
Story 3.6.5 (#278): the users overview sorts by name.
Second line with a | pipe.
`;

describe('isChangelogFragmentName', () => {
  it.each([
    ['670-docs-fragments.md', true],
    ['278-sort-users.md', true],
    ['README.md', false],
    ['notes.txt', false],
  ])('%s → %s', (name, ok) => {
    expect(isChangelogFragmentName(name)).toBe(ok);
  });
});

describe('bumpVersion', () => {
  it.each([
    ['2.73', '2.74'],
    ['1.9', '1.10'],
    ['0.41', '0.42'],
    ['3.23', '3.24'],
  ])('%s → %s', (from, to) => {
    expect(bumpVersion(from)).toBe(to);
  });
});

describe('parseChangelogFragment', () => {
  it('reads the target file, the date and the description', () => {
    const f = parseChangelogFragment(FRAGMENT, '278-sort-users.md');
    expect(f.files).toEqual(['docs/design/application-analysis&design.md']);
    expect(f.date).toBe('2026-12-05');
    expect(f.fileName).toBe('278-sort-users.md');
  });

  it('joins the description into one table-safe line', () => {
    const f = parseChangelogFragment(FRAGMENT, '278-sort-users.md');
    expect(f.description).toBe('Story 3.6.5 (#278): the users overview sorts by name. Second line with a \\| pipe.');
  });

  it('accepts several target files', () => {
    const f = parseChangelogFragment(FRAGMENT.replace('date:', 'file: docs/design/db-schema.sql\ndate:'), 'x.md');
    expect(f.files).toEqual(['docs/design/application-analysis&design.md', 'docs/design/db-schema.sql']);
  });

  it('refuses a fragment that carries a version number', () => {
    expect(() => parseChangelogFragment(FRAGMENT.replace('date:', 'version: 2.74\ndate:'), 'x.md')).toThrow(/version/i);
  });

  it('refuses a fragment without target file, date or description', () => {
    expect(() => parseChangelogFragment(FRAGMENT.replace(/file: .*\n/, ''), 'x.md')).toThrow(/file:/);
    expect(() => parseChangelogFragment(FRAGMENT.replace(/date: .*\n/, ''), 'x.md')).toThrow(/date:/);
    const noBody = '---\nfile: docs/design/db-schema.sql\ndate: 2026-12-05\n---\n\n';
    expect(() => parseChangelogFragment(noBody, 'x.md')).toThrow(/description/i);
  });

  it('refuses a date that is not YYYY-MM-DD', () => {
    expect(() => parseChangelogFragment(FRAGMENT.replace('2026-12-05', 'Dec 5, 2026'), 'x.md')).toThrow(/YYYY-MM-DD/);
  });
});
