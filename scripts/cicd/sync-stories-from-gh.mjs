#!/usr/bin/env node
/**
 * sync-stories-from-gh.mjs
 * Fetches all user-story issues from GitHub and updates the MD status markers.
 * Run manually via /sync-stories command.
 *
 * Rules (see lib/syncStoriesFromGh.mjs):
 *   - Issue CLOSED as completed → mark story [Implemented] in MD, unless the MD already records
 *     a final status or the story line tracks other issues
 *   - Issue OPEN or closed as not planned → leave MD as-is (never downgrade)
 */
import { spawnSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { applyClosedIssues } from './lib/syncStoriesFromGh.mjs';

const EPIC_FILE = 'docs/logbook/epic&user stories.md';

// ── 1. Fetch all user-story issues ───────────────────────────────────────────
const result = spawnSync('gh', [
  'issue', 'list',
  '--label', 'user-story',
  '--state', 'all',
  '--json', 'number,title,state,stateReason',
  '--limit', '1000',
], { encoding: 'utf8' });

if (result.status !== 0) {
  console.error('[sync-stories] gh CLI error:', result.stderr);
  process.exit(1);
}

const issues = JSON.parse(result.stdout);

// ── 2. Apply updates ──────────────────────────────────────────────────────────
const { content, changes } = applyClosedIssues(readFileSync(EPIC_FILE, 'utf8'), issues);
for (const { id, number } of changes) {
  console.log(`[sync-stories] ✓ Marked Story ${id} as [Implemented] (issue #${number} is closed)`);
}

// ── 3. Write back if changed ──────────────────────────────────────────────────
if (changes.length > 0) {
  writeFileSync(EPIC_FILE, content, 'utf8');
  console.log(`[sync-stories] Updated ${changes.length} story status(es) in ${EPIC_FILE}`);
} else {
  console.log('[sync-stories] No changes needed — MD is already in sync with GitHub.');
}
