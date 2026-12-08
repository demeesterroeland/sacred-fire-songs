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
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { QUARANTINE_REASON } from './vacuousAssertions';

export const FEATURES_DIR = 'testing/bdd/features';
export const SPECS_DIR = 'testing/e2e/tests';
export const E2E_TAG = '@e2e';
export const SCENARIO_TAG_PREFIX = '@scenario:';
/** Lowercase, digits, dots and dashes: no `@`, so an id never matches `--grep @smoke` or `/@headed/`. */
export const SCENARIO_ID = /^[a-z0-9][a-z0-9.-]*$/;

export interface E2eScenario {
  /** `<repo-relative feature path>:<line>` */
  location: string;
  name: string;
  /** The id of its `@scenario:<id>` tag; null when the scenario has none. */
  id: string | null;
  /** Every `@scenario:<id>` tag of the scenario; more than one is a violation. */
  ids: string[];
}

function filesUnder(root: string, dir: string, suffix: string): string[] {
  const absolute = path.join(root, dir);
  if (!existsSync(absolute)) return [];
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
          ids: ids.map((tag) => tag.slice(SCENARIO_TAG_PREFIX.length)),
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

export interface PlaywrightLink {
  id: string;
  /** `<repo-relative spec path>:<line>` of the test; a tag on a `test.describe` links each test inside it. */
  location: string;
  /** The issue of a `test.fixme(true, '#<issue>: …')` that skips the test (or its describe); null when it runs. */
  quarantine: string | null;
  /**
   * No CI job runs the test: it, or a describe around it, has `@headed` in its title or tags and none has `@smoke`.
   * The full-suite job runs only the headless projects (`grepInvert: /@headed/` in playwright.config.ts); the pull
   * request job runs `--grep @smoke` in every project, the headed ones too.
   */
  headedOnly: boolean;
}

export interface PlaywrightLinks {
  links: PlaywrightLink[];
  /** `tag` options with an entry that is not a string literal: the contract cannot read them. */
  unreadable: string[];
  /** `test(...)` and `test.describe(...)` calls whose body Playwright ignores, because it comes after argument 3. */
  misplaced: string[];
}

const TEST_CALL = /^test(\.(only|skip|fixme|fail))?$/;
const HEADED = /@headed/;
const SMOKE = /@smoke/;
const DESCRIBE_CALL = /^test\.describe(\.(serial|parallel|only|skip|fixme))*$/;

const isFunction = (node: ts.Node | undefined): node is ts.ArrowFunction | ts.FunctionExpression =>
  !!node && (ts.isArrowFunction(node) || ts.isFunctionExpression(node));

/** The entries of the `tag` option of a `test(...)` or `test.describe(...)` call. */
function tagEntries(options: ts.Expression | undefined): ts.Expression[] {
  if (!options || !ts.isObjectLiteralExpression(options)) return [];
  const tag = options.properties.find(
    (property): property is ts.PropertyAssignment =>
      ts.isPropertyAssignment(property) && property.name.getText() === 'tag',
  );
  if (!tag) return [];
  return ts.isArrayLiteralExpression(tag.initializer) ? [...tag.initializer.elements] : [tag.initializer];
}

/** `test.skip('title', fn)`, `test.fixme('title', fn)` and `test.describe.skip(...)` never run what they declare. */
const declaredSkip = (callee: string): string | null => (/\.(skip|fixme)$/.test(callee) ? callee : null);

/**
 * The issue of a `test.fixme(true, '#<issue>: …')` inside `body` (a test, a describe, or the whole file), not counting
 * the bodies of nested tests and describes (they are asked for themselves).
 */
function quarantineIn(body: ts.Node): string | null {
  let issue: string | null = null;
  const find = (node: ts.Node) => {
    if (issue) return;
    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText();
      if (TEST_CALL.test(callee) && callee !== 'test.fixme' && isFunction(node.arguments[node.arguments.length - 1])) return;
      if (DESCRIBE_CALL.test(callee)) return;
      const [condition, reason] = node.arguments;
      if (
        callee === 'test.fixme' &&
        condition?.kind === ts.SyntaxKind.TrueKeyword &&
        reason &&
        ts.isStringLiteralLike(reason) &&
        QUARANTINE_REASON.test(reason.text)
      ) {
        issue = /^#\d+/.exec(reason.text)![0];
        return;
      }
    }
    ts.forEachChild(node, find);
  };
  find(body);
  return issue;
}

/** The scenario ids a spec file links to: tags of a test, and tags of every `test.describe` around it. */
function linksOf(file: string, source: string): PlaywrightLinks {
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const result: PlaywrightLinks = { links: [], unreadable: [], misplaced: [] };
  const locationOf = (node: ts.Node) => `${file}:${sf.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;

  const idsOf = (call: ts.CallExpression): string[] =>
    tagEntries(call.arguments[1]).flatMap((entry) => {
      if (!ts.isStringLiteralLike(entry)) {
        result.unreadable.push(`${locationOf(entry)} has a tag that is not a string literal: ${entry.getText()}`);
        return [];
      }
      return entry.text.startsWith(SCENARIO_TAG_PREFIX) ? [entry.text.slice(SCENARIO_TAG_PREFIX.length)] : [];
    });

  /** Playwright greps the titles and the tags, of the test and of the describes around it. */
  const marked = (call: ts.CallExpression, marker: RegExp) =>
    marker.test(call.arguments[0]?.getText() ?? '') || tagEntries(call.arguments[1]).some((entry) => marker.test(entry.getText()));

  interface Scope {
    ids: string[];
    quarantine: string | null;
    headed: boolean;
    smoke: boolean;
  }
  const visit = (node: ts.Node, scope: Scope) => {
    const body = ts.isCallExpression(node) ? node.arguments[node.arguments.length - 1] : undefined;
    if (ts.isCallExpression(node) && isFunction(body)) {
      const callee = node.expression.getText();
      if (node.arguments.length > 3 && (DESCRIBE_CALL.test(callee) || TEST_CALL.test(callee))) {
        result.misplaced.push(
          `${locationOf(node)} passes the body of ${callee}(...) as argument ${node.arguments.length}: Playwright only runs a body that is argument 2 or 3`,
        );
      }
      if (DESCRIBE_CALL.test(callee)) {
        const inner = {
          ids: [...scope.ids, ...idsOf(node)],
          quarantine: scope.quarantine ?? declaredSkip(callee) ?? quarantineIn(body),
          headed: scope.headed || marked(node, HEADED),
          smoke: scope.smoke || marked(node, SMOKE),
        };
        ts.forEachChild(node, (child) => visit(child, inner));
        return;
      }
      if (TEST_CALL.test(callee)) {
        const quarantine = scope.quarantine ?? declaredSkip(callee) ?? quarantineIn(body);
        const headedOnly = (scope.headed || marked(node, HEADED)) && !(scope.smoke || marked(node, SMOKE));
        for (const id of [...scope.ids, ...idsOf(node)]) result.links.push({ id, location: locationOf(node), quarantine, headedOnly });
      }
    }
    ts.forEachChild(node, (child) => visit(child, scope));
  };
  visit(sf, { ids: [], quarantine: quarantineIn(sf), headed: false, smoke: false });
  return result;
}

export function readPlaywrightLinks(root: string): PlaywrightLinks {
  const files = filesUnder(root, SPECS_DIR, '.spec.ts').map((file) =>
    linksOf(file, readFileSync(path.join(root, file), 'utf8')),
  );
  return {
    links: files.flatMap((file) => file.links),
    unreadable: files.flatMap((file) => file.unreadable),
    misplaced: files.flatMap((file) => file.misplaced),
  };
}

const describeScenario = (scenario: E2eScenario) =>
  `${scenario.location} "${scenario.name}"${scenario.id ? ` (${SCENARIO_TAG_PREFIX}${scenario.id})` : ''}`;

/** Violations of the traceability contract for the repository at `root`; empty when it holds. */
export function checkTraceability(root: string, allowlist: readonly string[]): string[] {
  const listed = new Set(allowlist);
  const scenarios = readE2eScenarios(root);
  const { links, unreadable, misplaced } = readPlaywrightLinks(root);
  const declared = new Set(scenarios.flatMap((scenario) => (scenario.id ? [scenario.id] : [])));
  const proven = new Set(links.filter((link) => !link.quarantine && !link.headedOnly).map((link) => link.id));
  const quarantined = (id: string) => links.filter((link) => link.id === id && link.quarantine);
  const headedOnly = (id: string) => links.filter((link) => link.id === id && link.headedOnly);

  const untagged = scenarios
    .filter((scenario) => !scenario.id)
    .map((scenario) => `${describeScenario(scenario)} has no ${SCENARIO_TAG_PREFIX}<id> tag`);
  const repeated = scenarios
    .filter((scenario) => scenario.ids.length > 1)
    .map(
      (scenario) =>
        `${describeScenario(scenario)} has ${scenario.ids.length} ${SCENARIO_TAG_PREFIX.slice(0, -1)} tags (${scenario.ids.join(', ')}): keep one id`,
    );
  const malformed = scenarios
    .filter((scenario) => scenario.id && !SCENARIO_ID.test(scenario.id))
    .map((scenario) => `${describeScenario(scenario)} has an id that is not a valid ${SCENARIO_ID}`);
  const unproven = scenarios
    .filter((scenario) => scenario.id && SCENARIO_ID.test(scenario.id) && !proven.has(scenario.id) && !listed.has(scenario.id))
    .map((scenario) => {
      const skipped = quarantined(scenario.id!);
      if (skipped.length === 0) {
        const headed = headedOnly(scenario.id!);
        if (headed.length === 0) return `${describeScenario(scenario)} has no Playwright test that links to it`;
        return `${describeScenario(scenario)} is only linked by @headed tests without @smoke, which no CI job runs: ${headed.map((link) => link.location).join(', ')}; link a headless test or put the scenario on the allowlist`;
      }
      const where = skipped.map((link) => `${link.location} (${link.quarantine})`).join(', ');
      return `${describeScenario(scenario)} is only linked by quarantined tests, which prove nothing: ${where}; fix the bug or put the scenario on the allowlist`;
    });
  const dangling = links
    .filter((link) => !declared.has(link.id))
    .map((link) => `${link.location} links to ${SCENARIO_TAG_PREFIX}${link.id}, which no @e2e scenario carries`);
  const duplicates = [...Map.groupBy(scenarios.filter((scenario) => scenario.id), (scenario) => scenario.id)]
    .filter(([, sharing]) => sharing.length > 1)
    .map(
      ([id, sharing]) =>
        `${SCENARIO_TAG_PREFIX}${id} is carried by ${sharing.length} scenarios: ${sharing.map(describeScenario).join(', ')}`,
    );
  const entries = [...new Set(allowlist)];
  const gone = entries
    .filter((id) => !declared.has(id))
    .map((id) => `${SCENARIO_TAG_PREFIX}${id} is on the allowlist but no @e2e scenario carries it: remove it from the allowlist`);
  const stale = entries
    .filter((id) => declared.has(id) && proven.has(id))
    .map((id) => `${SCENARIO_TAG_PREFIX}${id} is on the allowlist but is linked by a Playwright test now: remove it from the allowlist`);
  return [...untagged, ...repeated, ...malformed, ...duplicates, ...unproven, ...dangling, ...stale, ...gone, ...unreadable, ...misplaced];
}
