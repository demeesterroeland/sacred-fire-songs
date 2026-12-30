import { describe, expect, it } from 'vitest';
import {
  buildMasters,
  formatHours,
  historyHours,
  MARKER_PREFIX,
  parseSessionFragment,
  splitHistory,
} from '../../../../scripts/docs/lib/logbook.mjs';

// Generated logbook masters = frozen history + marker line + fragments in date order (#670).
// Spec: testing/bdd/features/docs/docs-fragments.feature.

const TASKS = '# Tasks\n\n- [x] **Old work**\n    - [x] done\n\n';
const WALK = '# Project Walkthrough & History\n\n## Old section\n\nOld text.\n';
const TIME = [
  '# Time Tracking Report',
  '',
  '| Date | Curriculum / Activity | Estimated Effort | Status |',
  '|------|----------------------|------------------|--------|',
  '| **Dec 25** | **Days 1-2**: Setup | ~3.0 Hours | ✅ Completed |',
  '| **Dec 26** | **Day 2-3**: UI | ~2.5 Hours | ✅ Completed |',
  '| **Total** | **Development + AI Collaboration** | **~5.5 Hours** | |',
  '',
].join('\n');

function fragment(name: string, title: string, hours: string, date = name.slice(0, 10)) {
  return parseSessionFragment(
    `# ${title}\n\n## Tasks\n\n- [x] task of ${title}\n\n## Walkthrough\n\nWalk of ${title}.\n\n## Time\n\n| Date | Activity | Hours |\n| --- | --- | --- |\n| ${date} | **Work (${title})**: done. (estimate) | ${hours} |\n`,
    name,
  );
}

const A = fragment('2026-12-05-277-role.md', '#277 role', '3.0');
const B = fragment('2026-12-05-276-suspend.md', '#276 suspend', '4.0');
const C = fragment('2026-12-06-300-later.md', '#300 later', '0.75');

describe('formatHours', () => {
  it.each([
    [310.8, '310.8'],
    [313.55, '313.55'],
    [5, '5.0'],
    [0.1 + 0.2, '0.3'],
  ])('%s → %s', (n, text) => {
    expect(formatHours(n)).toBe(text);
  });
});

describe('splitHistory / historyHours', () => {
  it('the whole text is history while there is no marker line', () => {
    expect(splitHistory(TASKS)).toBe(TASKS);
  });

  it('history ends before the marker line', () => {
    expect(splitHistory(`${TASKS}${MARKER_PREFIX} — x -->\n\n## generated\n`)).toBe(TASKS);
  });

  it('sums the effort rows and ignores Total rows', () => {
    expect(historyHours(TIME)).toBe(5.5);
  });
});

describe('buildMasters', () => {
  const out = buildMasters({ tasks: TASKS, walkthrough: WALK, timetracking: TIME }, [C, A, B]);

  it('keeps the old history byte for byte in the tasks and walkthrough masters', () => {
    expect(out.tasks.startsWith(TASKS)).toBe(true);
    expect(out.walkthrough.startsWith(WALK)).toBe(true);
  });

  it('keeps the old time rows and drops the stale Total row of the history', () => {
    const history = TIME.replace('| **Total** | **Development + AI Collaboration** | **~5.5 Hours** | |\n', '');
    expect(out.timetracking.startsWith(history)).toBe(true);
    expect(out.timetracking.match(/\*\*Total\*\*/g)).toHaveLength(1);
  });

  it('writes exactly one marker line per master', () => {
    for (const text of Object.values(out)) expect(text.split(MARKER_PREFIX).length - 1).toBe(1);
  });

  it('lists the fragments in date order, then by file name', () => {
    const order = [...out.tasks.matchAll(/^## Session (.+)$/gm)].map((m) => m[1]);
    expect(order).toEqual([
      'December 5, 2026 (#276 suspend)',
      'December 5, 2026 (#277 role)',
      'December 6, 2026 (#300 later)',
    ]);
    const walk = [...out.walkthrough.matchAll(/^## Session (.+)$/gm)].map((m) => m[1]);
    expect(walk).toEqual([
      'December 5, 2026 — #276 suspend',
      'December 5, 2026 — #277 role',
      'December 6, 2026 — #300 later',
    ]);
    expect(out.tasks).toContain('- [x] task of #277 role');
    expect(out.walkthrough).toContain('Walk of #300 later.');
  });

  it('writes one time row per fragment row and a Total equal to history plus fragments', () => {
    expect(out.timetracking).toContain('| **December 5, 2026** | **Work (#277 role)**: done. (estimate) | ~3.0 Hours | Completed |');
    expect(out.timetracking).toContain('| **December 6, 2026** | **Work (#300 later)**: done. (estimate) | ~0.75 Hours | Completed |');
    expect(out.timetracking).toContain('| **Total** | **Development + AI Collaboration** | **~13.25 Hours** | |');
    const rows = [...out.timetracking.matchAll(/~([0-9.]+) Hours \| (?:✅ )?Completed/g)].map((m) => Number(m[1]));
    expect(rows.reduce((a, b) => a + b, 0)).toBeCloseTo(13.25, 5);
  });

  it('is deterministic: building from its own output gives the same output, whatever the fragment order', () => {
    const again = buildMasters(out, [B, C, A]);
    expect(again).toEqual(out);
  });

  it('with no fragments the masters hold the history and the marker only', () => {
    const empty = buildMasters({ tasks: TASKS, walkthrough: WALK, timetracking: TIME }, []);
    expect(empty.tasks).toBe(`${TASKS}${empty.tasks.slice(TASKS.length)}`);
    expect(empty.tasks.slice(TASKS.length).startsWith(MARKER_PREFIX)).toBe(true);
    expect(empty.timetracking).toContain('| **Total** | **Development + AI Collaboration** | **~5.5 Hours** | |');
  });
});
