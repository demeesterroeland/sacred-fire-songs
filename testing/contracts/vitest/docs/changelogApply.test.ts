import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { applyFragments, bumpVersion } from '../../../../scripts/docs/lib/changelog.mjs';

// Assigning versions at promotion (#670). Spec: testing/bdd/features/docs/docs-fragments.feature.

const frag = (fileName: string, date: string, description: string, file = 'docs/x.md') => ({
  fileName,
  files: [file],
  date,
  description,
});

const ASC = `# Doc

**Version:** 2.73
**Status:** Living Document
**Date:** Dec 5, 2026

## Changelog

| Version | Date | Description of Changes |
| ----- | ----- | ----- |
| **1.0** | Oct 26, 2023 | First. |
| **...** | ... | (Previous versions retained in history) |
| **2.73** | Dec 5, 2026 | Latest. |

## 1. Intro
`;

const DESC = `# Guide

**Version:** 0.41 | **Date:** Nov 24, 2026

## Changelog

| Version | Date | Change |
| :--- | :--- | :--- |
| 0.41 | Nov 24, 2026 | Newest. |
| 0.40 | Nov 13, 2026 | Older. |

Body.
`;

const SQL = `/*
 **Version:** 3.23
 **Status:** Current
 **Date:** December 5, 2026
 
 ## Usage
 It consolidates the initial schema and all subsequent migrations up to December 5, 2026.
 (v3.23: newest change).
 (v3.22: older change).
 (v2.7: Added categories).
 Run this in the Supabase SQL Editor to initialize a fresh database.
 */
create table x();
`;

const HTML = `<!--
**Version:** 1.4
**Status:** Draft
**Date:** February 1, 2026

## Changelog

| Version | Date | Description of Changes |
| ----- | ----- | ----- |
| **1.4** | Feb 1, 2026 | Newest. |
-->
<html></html>
`;

describe('applyFragments on a markdown table that lists versions oldest first', () => {
  const { text, versions } = applyFragments(ASC, 'docs/x.md', [
    frag('b-second.md', '2026-12-07', 'Second change.'),
    frag('a-first.md', '2026-12-06', 'First change.'),
  ]);

  it('gives each fragment the next version, oldest fragment first', () => {
    expect(versions).toEqual(['2.74', '2.75']);
  });

  it('appends the rows after the last numbered row, in the style of the table', () => {
    const lines = text.split('\n');
    const last = lines.indexOf('| **2.73** | Dec 5, 2026 | Latest. |');
    expect(lines[last + 1]).toBe('| **2.74** | Dec 6, 2026 | First change. |');
    expect(lines[last + 2]).toBe('| **2.75** | Dec 7, 2026 | Second change. |');
  });

  it('sets the header version and date once (the last fragment) and leaves everything else alone', () => {
    expect(text).toContain('**Version:** 2.75\n');
    expect(text).toContain('**Date:** Dec 7, 2026\n');
    expect(text.split('\n').length).toBe(ASC.split('\n').length + 2);
  });
});

describe('applyFragments on a markdown table that lists versions newest first', () => {
  it('inserts the new row above the newest one and updates version and date on the same header line', () => {
    const { text, versions } = applyFragments(DESC, 'docs/g.md', [frag('a.md', '2026-12-06', 'New.')]);
    expect(versions).toEqual(['0.42']);
    expect(text).toContain('**Version:** 0.42 | **Date:** Dec 6, 2026\n');
    const lines = text.split('\n');
    const sep = lines.indexOf('| :--- | :--- | :--- |');
    expect(lines[sep + 1]).toBe('| 0.42 | Dec 6, 2026 | New. |');
    expect(lines[sep + 2]).toBe('| 0.41 | Nov 24, 2026 | Newest. |');
  });
});

describe('applyFragments on a SQL header comment', () => {
  it('writes the entry above the newest one, updates version, date and the "up to" date', () => {
    const { text, versions } = applyFragments(SQL, 'docs/design/db-schema.sql', [frag('a.md', '2026-12-08', 'New column.')]);
    expect(versions).toEqual(['3.24']);
    expect(text).toContain(' **Version:** 3.24\n');
    expect(text).toContain(' **Date:** December 8, 2026\n');
    expect(text).toContain('migrations up to December 8, 2026.');
    const lines = text.split('\n');
    expect(lines[lines.indexOf(' (v3.23: newest change).') - 1]).toBe(' (v3.24: New column.)');
  });

  it('refuses a description that would close the SQL comment', () => {
    expect(() => applyFragments(SQL, 'docs/design/db-schema.sql', [frag('a.md', '2026-12-08', 'bad */ text')])).toThrow(/\*\//);
  });
});

describe('applyFragments on an HTML mockup with a markdown header in a comment', () => {
  it('works like markdown', () => {
    const { text } = applyFragments(HTML, 'docs/design/screens/s.html', [frag('a.md', '2026-02-02', 'Tweak.')]);
    expect(text).toContain('**Version:** 1.5\n');
    expect(text).toContain('| **1.5** | Feb 2, 2026 | Tweak. |\n-->');
  });
});

describe('applyFragments errors', () => {
  it('names the file when it has no version header', () => {
    expect(() => applyFragments('# No header\n', 'docs/x.md', [frag('a.md', '2026-12-06', 'x')])).toThrow(/docs\/x\.md.*Version/);
  });

  it('names the file when the changelog table is missing', () => {
    expect(() => applyFragments('# T\n\n**Version:** 1.0\n', 'docs/x.md', [frag('a.md', '2026-12-06', 'x')])).toThrow(/changelog/i);
  });
});

// Every versioned file of docs/ must be releasable: the formats in use are the contract of the script.
function listDocs(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === 'superpowers' || name === 'screenshots' ? [] : listDocs(p);
    return /\.(md|sql|html)$/.test(name) ? [p] : [];
  });
}

describe('applyFragments on every versioned docs file of this repository', () => {
  const root = resolve(__dirname, '../../../..');
  const versioned = listDocs(join(root, 'docs')).filter((p) => /^\s*\*\*Version:\*\*\s*\d/m.test(readFileSync(p, 'utf8').split('\n').slice(0, 30).join('\n')));

  it('finds the versioned files', () => {
    expect(versioned.length).toBeGreaterThan(30);
  });

  it.each(versioned.map((p) => [relative(root, p), p]))('%s gets two rows, a new header version and nothing else', (rel, p) => {
    const before = readFileSync(p, 'utf8');
    const old = /^\s*\*\*Version:\*\*\s*(\d+(?:\.\d+)+)/m.exec(before)![1];
    const { text, versions } = applyFragments(before, rel, [frag('a.md', '2030-01-02', 'Probe one.', rel), frag('b.md', '2030-01-03', 'Probe two.', rel)]);
    expect(versions).toEqual([bumpVersion(old), bumpVersion(bumpVersion(old))]);
    const oldLines = before.split('\n');
    const newLines = text.split('\n');
    expect(newLines.length).toBe(oldLines.length + 2);
    const remaining = new Map<string, number>();
    for (const l of newLines) remaining.set(l, (remaining.get(l) ?? 0) + 1);
    const removed = oldLines.filter((l) => {
      const n = remaining.get(l) ?? 0;
      if (n > 0) remaining.set(l, n - 1);
      return n === 0;
    });
    expect(removed.length).toBeLessThanOrEqual(3);
    for (const l of removed) expect(l).toMatch(/Version:|Date:|migrations up to/);
    expect(text).toContain(versions[1]);
  });
});
