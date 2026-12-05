import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseStories } from '../../../../scripts/cicd/lib/parseStories.mjs';

// No shared status sentences (#670): the status of a story lives on ONE line of its own, so two stories of the
// same epic never edit the same line (git also treats changes on adjacent lines as a conflict, so status lines of
// different stories have a line between them). Convention: docs/guides/development-workflow.md §7.
// Spec: docs/testing/docs-fragments.feature.

const ROOT = resolve(__dirname, '../../../..');
const epicDoc = readFileSync(resolve(ROOT, 'docs/logbook/epic&user stories.md'), 'utf8');
const designDoc = readFileSync(resolve(ROOT, 'docs/design/application-analysis&design.md'), 'utf8');

function epicSection(text: string, heading: string) {
  const start = text.indexOf(heading);
  const next = text.indexOf('\n### ', start + heading.length);
  return text.slice(start, next === -1 ? undefined : next);
}

describe('Epic 3.6 in the epics and user stories document', () => {
  const epic = epicSection(epicDoc, '### Epic 3.6: Administrative Management');

  it('has no sentence that lists several stories as implemented', () => {
    expect(epic).not.toMatch(/Stories \d+\.\d+\.\d+ \(#\d+\), \d+\.\d+\.\d+/);
    expect(epic).not.toMatch(/are implemented/);
  });

  it('points at the story header lines as the place of the status', () => {
    expect(epic).toMatch(/status of each story is the bracket in its own header line/);
  });

  it('gives every story a status in its own header line', () => {
    const stories = parseStories(epic);
    expect(stories.map((s: { id: string }) => s.id)).toEqual(Array.from({ length: 10 }, (_, i) => `3.6.${i + 1}`));
    for (const s of stories) expect(s.status, `Story ${s.id}`).toMatch(/^(Implemented|Planned, not started)$/);
    for (const s of stories.slice(0, 6)) expect(s.status, `Story ${s.id}`).toBe('Implemented');
  });
});

describe('progress list of the design document (Epic 3.6)', () => {
  const lines = designDoc.split('\n');
  const storyLines = lines.map((l, i) => ({ l, i })).filter(({ l }) => /\*\*\[[ x~]\]\*\*\s+Story 3\.6\.\d/.test(l));

  it('has one line per story', () => {
    expect(storyLines.map(({ l }) => /Story (3\.6\.\d)/.exec(l)![1])).toEqual(['3.6.1', '3.6.2', '3.6.3', '3.6.4', '3.6.5', '3.6.6']);
    for (const { l } of storyLines) expect(l.match(/Story \d+\.\d+\.\d+/g)).toHaveLength(1);
  });

  it('keeps a blank line between the status lines of different stories', () => {
    for (const { i } of storyLines) {
      expect(lines[i - 1].trim(), `line above ${i + 1}`).toBe('');
      expect(lines[i + 1].trim(), `line below ${i + 1}`).toBe('');
    }
  });

  it('has no summary line that lists the stories', () => {
    expect(designDoc).not.toMatch(/Administrative Management \(Epic 3\.6\):\s*\*\*\[x\]\*\*/);
  });
});
