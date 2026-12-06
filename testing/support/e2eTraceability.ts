/**
 * Traceability between `@e2e` Gherkin scenarios and the Playwright tests that prove them (Chore 10.1.15, #798).
 *
 * An `@e2e` scenario carries one id tag, `@scenario:<id>`, and a Playwright test that proves it repeats the
 * same string in its `tag` option. Tags on a test never change which tests the `@smoke` or `@headed` filters
 * select, because an id has no `@` after its first character.
 */
import { AstBuilder, GherkinClassicTokenMatcher, Parser } from '@cucumber/gherkin';
import type { Feature, FeatureChild, RuleChild, Tag } from '@cucumber/messages';
import { IdGenerator } from '@cucumber/messages';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

export const FEATURES_DIR = 'testing/bdd/features';
export const E2E_TAG = '@e2e';
export const SCENARIO_TAG_PREFIX = '@scenario:';

export interface E2eScenario {
  /** `<repo-relative feature path>:<line>` */
  location: string;
  name: string;
  /** The id of its `@scenario:<id>` tag; null when the scenario has none. */
  id: string | null;
}

function filesUnder(root: string, dir: string, suffix: string): string[] {
  const absolute = path.join(root, dir);
  return readdirSync(absolute, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const relative = `${dir}/${entry.name}`;
      if (entry.isDirectory()) return filesUnder(root, relative, suffix);
      return entry.name.endsWith(suffix) ? [relative] : [];
    });
}

const names = (tags: readonly Tag[]) => tags.map((tag) => tag.name);

/** Every scenario of a feature whose effective tags (Feature, Rule, Scenario, Examples) include `@e2e`. */
function e2eScenarios(file: string, feature: Feature): E2eScenario[] {
  const scenarios: E2eScenario[] = [];
  const visit = (children: readonly (FeatureChild | RuleChild)[], inherited: string[]) => {
    for (const child of children) {
      if ('rule' in child && child.rule) {
        visit(child.rule.children, [...inherited, ...names(child.rule.tags)]);
      } else if ('scenario' in child && child.scenario) {
        const { scenario } = child;
        const own = names(scenario.tags);
        const examples = scenario.examples.flatMap((example) => names(example.tags));
        if (![...inherited, ...own, ...examples].includes(E2E_TAG)) continue;
        const ids = own.filter((tag) => tag.startsWith(SCENARIO_TAG_PREFIX));
        scenarios.push({
          location: `${file}:${scenario.location.line}`,
          name: scenario.name,
          id: ids.length > 0 ? ids[0].slice(SCENARIO_TAG_PREFIX.length) : null,
        });
      }
    }
  };
  visit(feature.children, names(feature.tags));
  return scenarios;
}

export function readE2eScenarios(root: string): E2eScenario[] {
  return filesUnder(root, FEATURES_DIR, '.feature').flatMap((file) => {
    const parser = new Parser(new AstBuilder(IdGenerator.uuid()), new GherkinClassicTokenMatcher());
    const { feature } = parser.parse(readFileSync(path.join(root, file), 'utf8'));
    return feature ? e2eScenarios(file, feature) : [];
  });
}

const describeScenario = (scenario: E2eScenario) =>
  `${scenario.location} "${scenario.name}"${scenario.id ? ` (${SCENARIO_TAG_PREFIX}${scenario.id})` : ''}`;

/** Violations of the traceability contract for the repository at `root`; empty when it holds. */
export function checkTraceability(root: string, allowlist: readonly string[]): string[] {
  const listed = new Set(allowlist);
  return readE2eScenarios(root)
    .filter((scenario) => !scenario.id || !listed.has(scenario.id))
    .map((scenario) => `${describeScenario(scenario)} has no Playwright test that links to it`);
}
