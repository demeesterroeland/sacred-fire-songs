import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Layout & entry-point contract tests for Epic 10.1, Chore 10.1.1 (#721):
// - Only root playwright.config.ts exists in tracked files
// - testing/e2e/ and pr_issue-237.txt are gone; TESTING.md replaced the moved docs (#732)
// - Every npm test script in package.json is distinct and its paths resolve

const ROOT = resolve(__dirname, '../../../..');

// Out of scope for #721: #296 owns the broken k6 load-test path.
const OUT_OF_SCOPE_BROKEN_PATHS = new Set([
  'testing/performance/tests/scripts/load-test.js',
]);

function trackedFiles(): string[] {
  return execFileSync('git', ['ls-files'], { cwd: ROOT, encoding: 'utf8' })
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function tokenizeCommand(cmd: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;

  for (const ch of cmd) {
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

function extractPathTokens(cmd: string): string[] {
  const tokens = tokenizeCommand(cmd);
  const paths: string[] = [];

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    const prev = i > 0 ? tokens[i - 1] : '';

    if (token.startsWith('-')) continue;
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(token)) continue;
    if (prev === '--grep' || prev === '--grep-invert' || prev === '--profile') continue;

    if (
      token.includes('/') ||
      /\.(json|ts|tsx|js|mjs|cjs|sh|bats|ya?ml)$/.test(token)
    ) {
      paths.push(token);
    }
  }

  return paths;
}

describe('Chore 10.1.1 (#721): E2E layout & stale files', () => {
  it('keeps playwright.config.ts at the repo root as the only Playwright config', () => {
    const configs = trackedFiles().filter((file) =>
      /^playwright\.config\./.test(basename(file)),
    );
    expect(configs).toEqual(['playwright.config.ts']);
  });

  it('removes testing/e2e/ and stray pr_issue-237.txt', () => {
    const files = trackedFiles();
    expect(files.filter((file) => file.startsWith('testing/e2e/'))).toEqual([]);
    expect(files).not.toContain('pr_issue-237.txt');
    expect(existsSync(resolve(ROOT, 'testing/e2e'))).toBe(false);
    expect(existsSync(resolve(ROOT, 'pr_issue-237.txt'))).toBe(false);
  });

  // #732: TESTING.md replaced these; the hand-kept matrix went stale next to the @e2e traceability contract.
  it('keeps the replaced test docs and the hand-kept matrix removed', () => {
    const replaced = ['e2e/docs/e2e-overview.md', 'e2e/docs/test-matrix.md', 'docs/testing/e2e-test-overview.md', 'SUMMARY.md'];
    expect(replaced.filter((file) => existsSync(resolve(ROOT, file)))).toEqual([]);
  });
});

describe('Chore 10.1.1 (#721): npm test scripts are distinct and resolve', () => {
  const pkg = JSON.parse(
    readFileSync(resolve(ROOT, 'package.json'), 'utf8'),
  ) as { scripts: Record<string, string> };

  const testScripts = Object.entries(pkg.scripts).filter(
    ([name]) => name === 'test' || name.startsWith('test:'),
  );

  it('has no duplicate test script commands or aliases', () => {
    const byCommand = new Map<string, string[]>();
    for (const [name, cmd] of testScripts) {
      const list = byCommand.get(cmd) ?? [];
      list.push(name);
      byCommand.set(cmd, list);
    }

    const duplicates = [...byCommand.entries()].filter(
      ([, names]) => names.length > 1,
    );
    expect(duplicates).toEqual([]);

    const aliases = testScripts.filter(([, cmd]) =>
      /\bnpm\s+run\s+test\b|\bnpm\s+run\s+test:|\bnpm\s+test\b/.test(cmd),
    );
    expect(aliases).toEqual([]);

    const names = new Set(testScripts.map(([name]) => name));
    expect(names.has('test')).toBe(true);
    expect(names.has('test:unit')).toBe(false);
    expect(names.has('test:e2e:smart')).toBe(false);
    expect(names.has('test:e2e:laptop')).toBe(false);
  });

  it('resolves every path and Cucumber profile named by npm test scripts', () => {
    const cucumberConfig = JSON.parse(
      readFileSync(resolve(ROOT, 'cucumber.json'), 'utf8'),
    ) as Record<string, unknown>;

    for (const [name, cmd] of testScripts) {
      const pathTokens = extractPathTokens(cmd);
      for (const pathToken of pathTokens) {
        if (OUT_OF_SCOPE_BROKEN_PATHS.has(pathToken)) continue;
        expect(
          existsSync(resolve(ROOT, pathToken)),
          `script "${name}" references missing path "${pathToken}"`,
        ).toBe(true);
      }

      const tokens = tokenizeCommand(cmd);
      const profileIdx = tokens.indexOf('--profile');
      if (profileIdx !== -1 && tokens[profileIdx + 1]) {
        const profile = tokens[profileIdx + 1];
        expect(
          Object.hasOwn(cucumberConfig, profile),
          `script "${name}" references missing cucumber profile "${profile}"`,
        ).toBe(true);
      }
    }
  });

  it('does not leave stale references in live docs or ignore rules', () => {
    const liveFiles = [
      'TESTING.md',
      'testing/README.md',
      'testing/test-rules.md',
      'e2e/README.md',
      'testing/bdd/features/offline/offline.feature',
      'testing/bdd/features/i18n/i18n.feature',
      '.gitignore',
    ];
    const stalePattern =
      /testing\/e2e\/|pr_issue-237\.txt|test:e2e:smart|test:e2e:laptop|test:unit/;

    for (const relPath of liveFiles) {
      const content = readFileSync(resolve(ROOT, relPath), 'utf8');
      expect(content, `${relPath} still contains stale reference`).not.toMatch(
        stalePattern,
      );
    }
  });
});
