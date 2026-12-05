import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildMasters, historyHours, isSessionFragmentName, MARKER_PREFIX, parseSessionFragment, splitHistory } from '../../../../scripts/docs/lib/logbook.mjs';

// The three logbook masters are "frozen history + marker + generated" (#670). The history is what the logbook
// held on Dec 5, 2026, before the fragments: it must never change or lose a byte. The time total of that history
// was 310.8 hours (the sum of all its rows). If you really have to correct a typo in the history, update the hash
// in the same commit and say so in the PR.

const LOGBOOK = resolve(__dirname, '../../../../docs/logbook');
const read = (name: string) => readFileSync(resolve(LOGBOOK, name), 'utf8');
const sha = (text: string) => createHash('sha256').update(text).digest('hex');

const FROZEN = {
  'master-tasks.md': '7c82ea52a258bcd113bfa602bf139ab50b51c10936f488b26008ecf8c8a03c29',
  'master-walkthrough.md': '9e935207eb85a2d7ff9ea0267c259a6a7ae58490a81ddd627f4d92ed27c7ddb2',
  'master-timetracking.md': '814170b2f2eb0dfb1f8454b2948891ae7a34624f26eedfaec1e8400da2cc2a0b',
} as const;

describe('committed logbook masters', () => {
  it.each(Object.entries(FROZEN))('%s keeps its frozen history byte for byte above one marker line', (name, hash) => {
    const text = read(name);
    expect(text.split('\n').filter((l) => l.startsWith(MARKER_PREFIX))).toHaveLength(1);
    expect(sha(splitHistory(text))).toBe(hash);
  });

  it('the frozen time history sums to the 310.8 hours the old Total row claimed', () => {
    expect(historyHours(splitHistory(read('master-timetracking.md')))).toBe(310.8);
  });

  it('rebuild from every committed session fragment without touching the history', () => {
    // The generated block is rebuilt at promotion (npm run docs:release), so it may lag behind the fragments
    // on develop; what must always hold is that every fragment parses and the history stays above the marker.
    const dir = resolve(LOGBOOK, 'sessions');
    const fragments = readdirSync(dir)
      .filter(isSessionFragmentName)
      .map((n) => parseSessionFragment(readFileSync(resolve(dir, n), 'utf8'), n));
    const current = { tasks: read('master-tasks.md'), walkthrough: read('master-walkthrough.md'), timetracking: read('master-timetracking.md') };
    const rebuilt = buildMasters(current, fragments);
    expect(rebuilt.tasks.startsWith(splitHistory(current.tasks))).toBe(true);
    expect(rebuilt.walkthrough.startsWith(splitHistory(current.walkthrough))).toBe(true);
    expect(rebuilt.timetracking.startsWith(splitHistory(current.timetracking))).toBe(true);
    expect(buildMasters(rebuilt, fragments)).toEqual(rebuilt);
  });
});
