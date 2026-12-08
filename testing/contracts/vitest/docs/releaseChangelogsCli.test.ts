import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// `npm run docs:release-changelogs` (#670): at promotion every changelog fragment gets the next version of its
// target file; the fragments are consumed. Spec: testing/bdd/features/docs/docs-fragments.feature.

const SCRIPT = resolve(__dirname, '../../../../scripts/docs/release-changelogs.mjs');

const DOC = (version: string, rows: string) =>
  `# Doc\n\n**Version:** ${version}\n**Status:** Living Document\n**Date:** Dec 1, 2026\n\n## Changelog\n\n| Version | Date | Description of Changes |\n| ----- | ----- | ----- |\n${rows}\n\n## 1. Body\n`;

let root: string;
const write = (rel: string, content: string) => {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), content);
};
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');
const run = (...args: string[]) => spawnSync('node', [SCRIPT, '--root', root, ...args], { encoding: 'utf8' });
const fragment = (file: string, date: string, text: string) => `---\nfile: ${file}\ndate: ${date}\n---\n${text}\n`;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'sfs-changelog-'));
  write('docs/design/a.md', DOC('1.2', '| **1.1** | Nov 1, 2026 | One. |\n| **1.2** | Dec 1, 2026 | Two. |'));
  write('docs/guides/b.md', DOC('0.5', '| **0.5** | Dec 1, 2026 | Five. |'));
  write('docs/design/changelog.d/README.md', '# Not a fragment\n');
  write('docs/design/changelog.d/10-first.md', fragment('docs/design/a.md', '2026-12-02', 'First change.'));
  write('docs/design/changelog.d/11-second.md', fragment('docs/design/a.md', '2026-12-03', 'Second change.'));
  write('docs/guides/changelog.d/12-guide.md', fragment('docs/guides/b.md', '2026-12-04', 'Guide change.'));
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('release-changelogs.mjs and a generated file (#821)', () => {
  beforeEach(() => {
    write('docs/design/db-schema.sql', '-- GENERATED FILE. DO NOT EDIT BY HAND.\nCREATE TABLE t ();\n');
    write('docs/design/changelog.d/20-schema-only.md', fragment('docs/design/db-schema.sql', '2026-12-05', 'Column added.'));
    write(
      'docs/design/changelog.d/21-both.md',
      `---\nfile: docs/design/a.md\nfile: docs/design/db-schema.sql\ndate: 2026-12-05\n---\nBoth files.\n`,
    );
  });

  it('consumes a fragment for a generated file without an error and leaves the file alone', () => {
    const r = run();
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('docs/design/db-schema.sql: generated, not versioned');
    expect(read('docs/design/db-schema.sql')).toBe('-- GENERATED FILE. DO NOT EDIT BY HAND.\nCREATE TABLE t ();\n');
    expect(existsSync(join(root, 'docs/design/changelog.d/20-schema-only.md'))).toBe(false);
  });

  it('still releases the other target of a fragment that names both', () => {
    run();
    expect(read('docs/design/a.md')).toContain('Both files.');
    expect(existsSync(join(root, 'docs/design/changelog.d/21-both.md'))).toBe(false);
  });

  it('--dry-run reports the generated file and writes nothing', () => {
    const r = run('--dry-run');
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('docs/design/db-schema.sql: generated, not versioned');
    expect(existsSync(join(root, 'docs/design/changelog.d/20-schema-only.md'))).toBe(true);
  });
});

describe('release-changelogs.mjs', () => {
  it('assigns one version per fragment of each file, in date order, and writes header and rows once', () => {
    const r = run();
    expect(r.status).toBe(0);
    const a = read('docs/design/a.md');
    expect(a).toContain('**Version:** 1.4\n');
    expect(a).toContain('**Date:** Dec 3, 2026\n');
    expect(a).toContain('| **1.3** | Dec 2, 2026 | First change. |\n| **1.4** | Dec 3, 2026 | Second change. |\n');
    const b = read('docs/guides/b.md');
    expect(b).toContain('**Version:** 0.6\n');
    expect(b).toContain('| **0.6** | Dec 4, 2026 | Guide change. |');
  });

  it('deletes the fragments it released and keeps the README', () => {
    run();
    expect(existsSync(join(root, 'docs/design/changelog.d/10-first.md'))).toBe(false);
    expect(existsSync(join(root, 'docs/design/changelog.d/11-second.md'))).toBe(false);
    expect(existsSync(join(root, 'docs/guides/changelog.d/12-guide.md'))).toBe(false);
    expect(existsSync(join(root, 'docs/design/changelog.d/README.md'))).toBe(true);
  });

  it('a second run finds nothing to do and changes nothing', () => {
    run();
    const after = read('docs/design/a.md');
    const r = run();
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/no pending/i);
    expect(read('docs/design/a.md')).toBe(after);
  });

  it('--check lists the pending fragments, exits 1 and writes nothing', () => {
    const before = read('docs/design/a.md');
    const r = run('--check');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('docs/design/changelog.d/10-first.md');
    expect(r.stderr).toContain('docs/guides/changelog.d/12-guide.md');
    expect(read('docs/design/a.md')).toBe(before);
    expect(existsSync(join(root, 'docs/design/changelog.d/10-first.md'))).toBe(true);
  });

  it('--check passes when no fragment is pending', () => {
    run();
    expect(run('--check').status).toBe(0);
  });

  it('refuses a fragment whose target file does not exist and changes nothing', () => {
    write('docs/design/changelog.d/13-ghost.md', fragment('docs/design/missing.md', '2026-12-05', 'Ghost.'));
    const before = read('docs/design/a.md');
    const r = run();
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('docs/design/missing.md');
    expect(read('docs/design/a.md')).toBe(before);
    expect(existsSync(join(root, 'docs/design/changelog.d/10-first.md'))).toBe(true);
  });

  it('--dry-run prints the versions it would assign and writes nothing', () => {
    const before = read('docs/design/a.md');
    const r = run('--dry-run');
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('docs/design/a.md: 1.2 → 1.4');
    expect(read('docs/design/a.md')).toBe(before);
    expect(existsSync(join(root, 'docs/design/changelog.d/10-first.md'))).toBe(true);
  });
});
