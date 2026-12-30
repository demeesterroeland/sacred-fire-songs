import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs module without types
import { applyClosedIssues, storyIdFromTitle } from '../../../../scripts/cicd/lib/syncStoriesFromGh.mjs';

// `node scripts/cicd/sync-stories-from-gh.mjs` promotes stories in `docs/logbook/epic&user stories.md`
// to [Implemented] when their GitHub issue is closed. It must never undo a decision recorded in the doc.

type Issue = { number: number; title: string; state: 'OPEN' | 'CLOSED'; stateReason: string | null };
const closed = (number: number, id: string, stateReason = 'COMPLETED'): Issue => ({
  number,
  title: `[Story ${id}] Some story`,
  state: 'CLOSED',
  stateReason,
});

describe('storyIdFromTitle', () => {
  it.each([
    ['[Story 1.1.1] As a Member, I want to add a song', '1.1.1'],
    ['[Story 1.1.2-bis] Smart paste', '1.1.2-bis'],
    ['[Story 6.2.34 · G1.6] As a Member, I want to see similar songs', '6.2.34'],
    ['[Story 3.1.4.2] GuestGate locked preview', '3.1.4.2'],
  ])('reads the story id from %s', (title, id) => {
    expect(storyIdFromTitle(title)).toBe(id);
  });

  it('returns null for a title without a story id', () => {
    expect(storyIdFromTitle('fix(auth): harden /auth/confirm')).toBeNull();
  });
});

describe('applyClosedIssues', () => {
  it('marks a story without a status as implemented when its issue is closed as completed', () => {
    const md = '**Story 1.1.5:** (#229) As a Guest, I want my draft back.\n';
    const { content, changes } = applyClosedIssues(md, [closed(229, '1.1.5')]);
    expect(content).toBe('**Story 1.1.5: [Implemented]** (#229) As a Guest, I want my draft back.\n');
    expect(changes).toEqual([{ id: '1.1.5', number: 229 }]);
  });

  it.each(['[Closed, not planned]', '[Superseded by 6.1.40]', '[Not Implemented]', '[Implemented]'])(
    'never overwrites the final status %s',
    (tag) => {
      const md = `**Story 3.5.1: ${tag}** (#110) As a Member, I want to say I play an instrument.\n`;
      const { content, changes } = applyClosedIssues(md, [closed(110, '3.5.1')]);
      expect(content).toBe(md);
      expect(changes).toEqual([]);
    },
  );

  it.each(['[Partial]', '[Planned, not started]', '[In progress]'])('promotes the open status %s', (tag) => {
    const md = `**Story 5.1.8: ${tag}** (#297) As a Maintainer, I want versioned releases.\n`;
    const { content } = applyClosedIssues(md, [closed(297, '5.1.8')]);
    expect(content).toBe('**Story 5.1.8: [Implemented]** (#297) As a Maintainer, I want versioned releases.\n');
  });

  it('ignores a closed issue that the story line does not reference', () => {
    // 4.1.8 tracks the reopened #100; the old duplicate #90 is closed.
    const md = '**Story 4.1.8:** (#100, reopened: Duplicate is not built) As a Musician, I want to duplicate a playlist.\n';
    const { content, changes } = applyClosedIssues(md, [closed(90, '4.1.8')]);
    expect(content).toBe(md);
    expect(changes).toEqual([]);
  });

  it('does not promote a story whose issue was closed as not planned', () => {
    const md = '**Story 3.1.1:** (#13) As a Guest, I want to sign up with Google.\n';
    const { content } = applyClosedIssues(md, [closed(13, '3.1.1', 'NOT_PLANNED')]);
    expect(content).toBe(md);
  });

  it('leaves open issues alone', () => {
    const md = '**Story 3.6.9:** (#714) As an Admin, I want to resend an invitation.\n';
    const open: Issue = { number: 714, title: '[Story 3.6.9] Resend', state: 'OPEN', stateReason: null };
    expect(applyClosedIssues(md, [open]).content).toBe(md);
  });

  it('does not touch a story whose id only starts with the issue story id', () => {
    const md = '**Story 1.1.10:** (#233) As a User, I want my avatar at once.\n';
    expect(applyClosedIssues(md, [closed(1, '1.1.1')]).content).toBe(md);
  });
});
