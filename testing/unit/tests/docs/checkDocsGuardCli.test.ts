import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// scripts/docs/check-docs-guard.mjs (#670): runs the docs guard over the files of a pull request.
// It only warns (annotation + step summary) unless DOCS_GUARD_STRICT=1.

const SCRIPT = resolve(__dirname, '../../../../scripts/docs/check-docs-guard.mjs');

let dir: string;
let filesJson: string;
let summary: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'sfs-guard-'));
  filesJson = join(dir, 'files.json');
  summary = join(dir, 'summary.md');
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function run(files: unknown[], env: Record<string, string> = {}) {
  writeFileSync(filesJson, JSON.stringify(files));
  return spawnSync('node', [SCRIPT], {
    encoding: 'utf8',
    env: { ...process.env, PR_HEAD: 'feat/1-x', DOCS_GUARD_FILES: filesJson, GITHUB_STEP_SUMMARY: summary, ...env },
  });
}

describe('check-docs-guard.mjs', () => {
  it('passes quietly when the pull request writes fragments only', () => {
    const r = run([{ filename: 'docs/logbook/sessions/2026-12-06-1-x.md', status: 'added' }]);
    expect(r.status).toBe(0);
    expect(r.stdout).not.toContain('::warning');
    expect(r.stdout).not.toContain('::error');
  });

  it('warns about an edited master without failing the job', () => {
    const r = run([{ filename: 'docs/logbook/master-tasks.md', status: 'modified' }]);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('::warning title=Docs fragments::');
    expect(r.stdout).toContain('docs/logbook/master-tasks.md');
  });

  it('fails the job on the same input with DOCS_GUARD_STRICT=1', () => {
    const r = run([{ filename: 'docs/logbook/master-tasks.md', status: 'modified' }], { DOCS_GUARD_STRICT: '1' });
    expect(r.status).toBe(1);
    expect(r.stdout).toContain('::error title=Docs fragments::');
  });

  it('detects version headers on renamed docs files and warns when no fragment targets them', () => {
    const r = run([{ filename: 'docs/guides/user-guide.md', status: 'renamed', patch: '@@ -1 +1,2 @@\n a\n+b\n' }]);
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('::warning title=Docs fragments::');
    expect(r.stdout).toContain('docs/guides/user-guide.md');
  });

  it('never fails when it cannot read the pull request', () => {
    const r = spawnSync('node', [SCRIPT], { encoding: 'utf8', env: { ...process.env, PR_HEAD: 'feat/1-x', DOCS_GUARD_FILES: join(dir, 'missing.json'), GITHUB_STEP_SUMMARY: summary } });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('could not run');
  });
});
