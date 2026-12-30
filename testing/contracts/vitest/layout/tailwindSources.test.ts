import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import tailwind from '@tailwindcss/postcss';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../../../support/workflowContract';

/**
 * Smart CI gating (#934, review nit 1): a docs-only pull request skips `next build`. Tailwind v4 scans
 * every tracked file for class names, so an arbitrary class in documentation (`bg-[...]` in a Markdown
 * example) would land in the compiled CSS, and a broken one could fail the build that the docs-only
 * pull request skipped. app/globals.css therefore keeps documentation out of the scan.
 */
describe('Tailwind does not scan documentation', () => {
  const globals = readFileSync(path.join(REPO_ROOT, 'app/globals.css'), 'utf8');

  it('excludes docs/ and every Markdown file in app/globals.css', () => {
    expect(globals).toContain('@source not "../docs";');
    expect(globals).toContain('@source not "../**/*.md";');
  });

  it('leaves classes in documentation out of the CSS and keeps classes in code', async () => {
    const sources = globals.split('\n').filter((line) => line.startsWith('@source'));
    const dir = mkdtempSync(path.join(tmpdir(), 'tailwind-sources-'));
    try {
      const write = (file: string, text: string) => {
        mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
        writeFileSync(path.join(dir, file), text);
      };
      symlinkSync(path.join(REPO_ROOT, 'node_modules'), path.join(dir, 'node_modules'));
      write('app/globals.css', ['@import "tailwindcss";', ...sources, ''].join('\n'));
      write('app/page.tsx', 'export default () => <p className="bg-[#0c0de0]" />;\n');
      write('docs/guides/a.md', '<p class="bg-[#d0c5d0]"></p>\n');
      write('docs/design/screens/a.html', '<p class="bg-[#d0c5e1]"></p>\n');
      write('README.md', '<p class="bg-[#2eadee]"></p>\n');
      write('.claude/commands/notes.md', '<p class="bg-[#7e57ed]"></p>\n');
      const from = path.join(dir, 'app/globals.css');
      const { css } = await postcss([tailwind({ base: dir })]).process(readFileSync(from, 'utf8'), { from });
      expect(css).toContain('#0c0de0');
      for (const colour of ['#d0c5d0', '#d0c5e1', '#2eadee', '#7e57ed']) expect(css, colour).not.toContain(colour);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 30_000);
});
