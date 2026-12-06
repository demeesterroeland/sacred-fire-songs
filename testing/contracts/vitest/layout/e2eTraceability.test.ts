import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { checkTraceability } from '../../../support/e2eTraceability';

// Chore 10.1.15 (#798): every `@e2e` scenario names a stable id (`@scenario:<id>`) and a Playwright test
// proves it by repeating that id in its `tag` option. Specification:
// testing/bdd/features/cicd/e2e-traceability.feature.

const roots: string[] = [];
afterAll(() => roots.forEach((root) => rmSync(root, { recursive: true, force: true })));

/** A throwaway repository with the given feature files and Playwright specs (path -> source). */
function repo(files: { features?: Record<string, string>; specs?: Record<string, string> }): string {
  const root = mkdtempSync(path.join(tmpdir(), 'e2e-traceability-'));
  roots.push(root);
  const write = (dir: string, entries: Record<string, string> = {}) => {
    for (const [name, source] of Object.entries(entries)) {
      const file = path.join(root, dir, name);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, source);
    }
  };
  write('testing/bdd/features', files.features);
  write('e2e/tests', files.specs);
  return root;
}

const feature = (...scenarios: string[]) => `Feature: Demo\n\n${scenarios.join('\n\n')}\n`;

describe('an @e2e scenario without a Playwright test', () => {
  const unlinked = feature('  @e2e @scenario:demo-opens\n  Scenario: The demo opens\n    Then it opens');

  it('fails the contract and names the scenario when it is not on the allowlist', () => {
    const root = repo({ features: { 'demo.feature': unlinked } });

    const violations = checkTraceability(root, []);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('demo.feature');
    expect(violations[0]).toContain('The demo opens');
    expect(violations[0]).toContain('@scenario:demo-opens');
  });
});
