/**
 * Pure logic of sync-stories-from-gh.mjs: promote stories in the epic & user stories doc to
 * [Implemented] when their GitHub issue is closed as completed.
 *
 * It never undoes a decision recorded in the doc:
 *   - a final status ([Implemented], [Closed, not planned], [Superseded …], [Not Implemented]) stays;
 *     only no status or an open one ([Partial], [Planned …], [In progress …]) is promoted;
 *   - when the story line names issues (#123), only a closed issue among those counts, so a closed
 *     duplicate issue cannot promote a story that tracks another, reopened issue;
 *   - an issue closed as not planned promotes nothing.
 */

const OPEN_STATUS = /^\[(partial|planned|in progress|not started)\b/i;

/** "[Story 6.2.34 · G1.6] …" → "6.2.34"; null when the title holds no story id. */
export function storyIdFromTitle(title) {
  const m = title.match(/\[Story (\d+(?:\.\d+)+(?:-bis)?)(?:\s*·[^\]]*)?\]/i);
  return m ? m[1] : null;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');

/**
 * @param {string} content markdown of the epic & user stories doc
 * @param {{ number: number, title: string, state: string, stateReason?: string | null }[]} issues
 * @returns {{ content: string, changes: { id: string, number: number }[] }}
 */
export function applyClosedIssues(content, issues) {
  const changes = [];
  for (const issue of issues) {
    if (issue.state !== 'CLOSED' || (issue.stateReason ?? 'COMPLETED') !== 'COMPLETED') continue;
    const id = storyIdFromTitle(issue.title);
    if (!id) continue;

    // "**Story 1.1.5:** rest" or "**Story 1.1.5: [Partial]** rest", one line at a time.
    const lineRe = new RegExp(`^(\\*\\*Story ${escapeRe(id)}:?)\\s*(\\[[^\\]]*\\])?\\s*\\*\\*(.*)$`, 'gm');
    content = content.replace(lineRe, (line, prefix, status, rest) => {
      if (status && !OPEN_STATUS.test(status)) return line;
      const refs = [...rest.matchAll(/#(\d+)/g)].map((m) => Number(m[1]));
      if (refs.length > 0 && !refs.includes(issue.number)) return line;
      changes.push({ id, number: issue.number });
      return `${prefix.endsWith(':') ? prefix : `${prefix}:`} [Implemented]**${rest}`;
    });
  }
  return { content, changes };
}
