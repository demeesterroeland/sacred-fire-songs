/**
 * Issue #950: a plain `next/link` prefetches every link that scrolls into view. All links go through
 * `components/ui/app-link.tsx`, which switches that off, so only that file may import `next/link`.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const SOURCE_DIRS = ['app', 'components', 'context', 'hooks', 'lib'];
const APP_LINK = path.join('components', 'ui', 'app-link.tsx');

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(file);
    return /\.tsx?$/.test(entry.name) ? [file] : [];
  });

describe('links do not prefetch (#950)', () => {
  it('only AppLink imports next/link', () => {
    const files = SOURCE_DIRS.flatMap(sourceFiles);
    expect(files.length).toBeGreaterThan(100);
    const offenders = files.filter((file) => file !== APP_LINK && /from ['"]next\/link['"]/.test(readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
