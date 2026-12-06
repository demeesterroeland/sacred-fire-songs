import { describe, expect, it } from 'vitest';
import { formatLongDate, isSessionFragmentName, parseSessionFragment } from '../../../../scripts/docs/lib/logbook.mjs';

// Logbook session fragments (#670). Spec: testing/bdd/features/docs/docs-fragments.feature.

const FRAGMENT = `# Story 3.6.4, #277: admin changes a user's role

## Tasks

- [x] Feature file first
- [ ] CI green, owner merge

## Walkthrough

An admin changes a role from the user detail page.

Second paragraph.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-05 | **Feature/Admin (Story 3.6.4, #277)**: role change. (estimate) | 3.0 |
| 2026-12-06 | **Fix/Review (#277)**: review fixes. (estimate) | 0.75 |
`;

describe('isSessionFragmentName', () => {
  it.each([
    ['2026-12-05-277-admin-role.md', true],
    ['2026-12-05-670-docs-fragments.md', true],
    ['README.md', false],
    ['2026-12-05.md', false],
    ['277-admin-role.md', false],
    ['2026-12-05-277-admin-role.txt', false],
  ])('%s → %s', (name, ok) => {
    expect(isSessionFragmentName(name)).toBe(ok);
  });
});

describe('formatLongDate', () => {
  it('writes an ISO date like the logbook does', () => {
    expect(formatLongDate('2026-12-05')).toBe('December 5, 2026');
    expect(formatLongDate('2026-01-13')).toBe('January 13, 2026');
  });
});

describe('parseSessionFragment', () => {
  it('reads date, issue and slug from the file name', () => {
    const f = parseSessionFragment(FRAGMENT, '2026-12-05-277-admin-role.md');
    expect(f.date).toBe('2026-12-05');
    expect(f.issue).toBe('277');
    expect(f.slug).toBe('admin-role');
  });

  it('reads the title and the three fixed sections', () => {
    const f = parseSessionFragment(FRAGMENT, '2026-12-05-277-admin-role.md');
    expect(f.title).toBe("Story 3.6.4, #277: admin changes a user's role");
    expect(f.tasks).toBe('- [x] Feature file first\n- [ ] CI green, owner merge');
    expect(f.walkthrough).toBe('An admin changes a role from the user detail page.\n\nSecond paragraph.');
  });

  it('reads the time rows with date, activity and hours', () => {
    const f = parseSessionFragment(FRAGMENT, '2026-12-05-277-admin-role.md');
    expect(f.time).toEqual([
      { date: '2026-12-05', activity: '**Feature/Admin (Story 3.6.4, #277)**: role change. (estimate)', hours: 3 },
      { date: '2026-12-06', activity: '**Fix/Review (#277)**: review fixes. (estimate)', hours: 0.75 },
    ]);
  });

  it('escapes unescaped pipes in time row activities and preserves already-escaped pipes', () => {
    const withPipes = `${FRAGMENT}| 2026-12-06 | Fix A | B and C \\| D | 1.25 |\n`;
    const f = parseSessionFragment(withPipes, '2026-12-05-277-admin-role.md');
    expect(f.time[2]).toEqual({
      date: '2026-12-06',
      activity: 'Fix A \\| B and C \\| D',
      hours: 1.25,
    });
  });

  it.each(['## Tasks', '## Walkthrough', '## Time'])('refuses a fragment without "%s"', (heading) => {
    const broken = FRAGMENT.replace(heading, '## Other');
    expect(() => parseSessionFragment(broken, '2026-12-05-277-admin-role.md')).toThrow(heading);
  });

  it('refuses a time row without a numeric hours value', () => {
    const broken = FRAGMENT.replace('| 3.0 |', '| lots |');
    expect(() => parseSessionFragment(broken, '2026-12-05-277-admin-role.md')).toThrow(/hours/i);
  });

  it('refuses a file name without a date prefix', () => {
    expect(() => parseSessionFragment(FRAGMENT, 'admin-role.md')).toThrow(/YYYY-MM-DD/);
  });
});
