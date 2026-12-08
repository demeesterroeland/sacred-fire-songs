// #697: static detector for tests that cannot fail for the right reason.
// Used by testing/contracts/vitest/assertions/vacuousAssertions.test.ts.
import ts from 'typescript';

export interface Violation {
  rule: 'data-skip' | 'weak-presence' | 'tautology';
  line: number;
  detail: string;
}

/**
 * A skip that depends only on the browser project is a scope decision, not a missing precondition. Every
 * root identifier of the condition must be a project fact: `isMobile || !songId` still hides a seed gap.
 */
const PROJECT_IDENTIFIERS = new Set(['testInfo', 'isMobile', 'browserName']);

function isProjectCondition(condition: ts.Node): boolean {
  let projectOnly = true;
  let mentionsProject = false;
  walk(condition, (n) => {
    if (!ts.isIdentifier(n)) return;
    const parent = n.parent;
    // A property name (`.project`, `.name`, `.test`) or a binding key (`{ isMobile }`) is not a root identifier.
    if (ts.isPropertyAccessExpression(parent) && parent.name === n) return;
    if (ts.isParameter(parent) && parent.name === n && PROJECT_IDENTIFIERS.has(n.text)) return;
    if (ts.isBindingElement(parent)) return;
    if (PROJECT_IDENTIFIERS.has(n.text)) mentionsProject = true;
    else projectOnly = false;
  });
  return projectOnly && mentionsProject;
}

function parse(file: string, source: string): ts.SourceFile {
  return ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
}

function walk(node: ts.Node, visit: (n: ts.Node) => void): void {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

/**
 * A known app bug quarantined until its issue is fixed: `test.fixme(true, '#811: …')`. Unconditional and
 * tied to an issue, so it cannot hide a missing seed row, and it reads as fixme (not passed) in the report.
 */
export const QUARANTINE_REASON = /^#\d+: \S/;

function isQuarantine(callee: string, condition: ts.Node | undefined, reason: string): boolean {
  return callee === 'test.fixme' && condition?.kind === ts.SyntaxKind.TrueKeyword && QUARANTINE_REASON.test(reason);
}

/**
 * Playwright `test.skip(condition, reason)` / `test.fixme(...)` / `testInfo.skip(...)` and skipped or fixme
 * `test.describe` blocks that do not depend on the browser project. `allowedReasons` lists the reasons of skips that depend on the environment (never on seed data).
 */
export function findDataSkips(file: string, source: string, allowedReasons: string[] = []): Violation[] {
  const sf = parse(file, source);
  const found: Violation[] = [];
  walk(sf, (node) => {
    if (!ts.isCallExpression(node) || !/^(test(\.describe)?|testInfo)\.(skip|fixme)$/.test(node.expression.getText())) return;
    const [condition, reason] = node.arguments;
    if (condition && isProjectCondition(condition)) return;
    const text = reason && ts.isStringLiteralLike(reason) ? reason.text : '';
    if (text && allowedReasons.includes(text)) return;
    if (isQuarantine(node.expression.getText(), condition, text)) return;
    found.push({
      rule: 'data-skip',
      line: sf.getLineAndCharacterOfPosition(node.getStart()).line + 1,
      detail: text || node.getText().slice(0, 80),
    });
  });
  return found;
}

/**
 * Testing Library `getBy*` / `findBy*` queries throw when nothing matches, so `toBeTruthy()` on them can
 * already fail. Playwright locators (`page.getByRole`) never throw, so the exemption does not apply in `testing/e2e/`.
 */
const THROWING_QUERY = /^(get|find)(All)?By[A-Z]/;

function isThrowingQuery(node: ts.Expression): boolean {
  const inner = ts.isAwaitExpression(node) ? node.expression : node;
  if (!ts.isCallExpression(inner)) return false;
  const callee = inner.expression;
  if (ts.isIdentifier(callee)) return THROWING_QUERY.test(callee.text);
  return ts.isPropertyAccessExpression(callee) && THROWING_QUERY.test(callee.name.text);
}

/** The `expect(actual, message)` call behind a matcher chain such as `expect(x).not.toBe`. */
function expectCall(matcher: ts.PropertyAccessExpression): { call: ts.CallExpression; negated: boolean } | null {
  let node: ts.Expression = matcher.expression;
  let negated = false;
  while (ts.isPropertyAccessExpression(node)) {
    if (node.name.text === 'not') negated = true;
    node = node.expression;
  }
  if (!ts.isCallExpression(node) || !/^expect(\.soft)?$/.test(node.expression.getText())) return null;
  return { call: node, negated };
}

/**
 * `expect(x).toBeTruthy()` / `.toBeDefined()` / `.not.toBeUndefined()` accept almost any value (the last two
 * even accept `null`). Assert the value, type or shape instead. Only the throwing Testing Library queries are
 * exempt.
 */
export function findWeakPresence(file: string, source: string): Violation[] {
  const sf = parse(file, source);
  const found: Violation[] = [];
  walk(sf, (node) => {
    if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return;
    const matcher = node.expression.name.text;
    if (!/^to(BeTruthy|BeDefined|BeUndefined)$/.test(matcher)) return;
    const chain = expectCall(node.expression);
    // `toBeUndefined` is only weak when negated; the other two only when not negated.
    if (!chain || chain.negated !== (matcher === 'toBeUndefined')) return;
    const actual = chain.call.arguments[0];
    if (actual && !file.startsWith('testing/e2e/') && isThrowingQuery(actual)) return;
    found.push({
      rule: 'weak-presence',
      line: sf.getLineAndCharacterOfPosition(node.expression.name.getStart()).line + 1,
      detail: `${actual?.getText().replace(/\s+/g, ' ').slice(0, 60)} → ${chain.negated ? 'not.' : ''}${matcher}`,
    });
  });
  return found;
}

const isLiteral = (n: ts.Node): boolean =>
  ts.isStringLiteralLike(n) ||
  ts.isNumericLiteral(n) ||
  [ts.SyntaxKind.TrueKeyword, ts.SyntaxKind.FalseKeyword, ts.SyntaxKind.NullKeyword].includes(n.kind);

function hasCall(node: ts.Node): boolean {
  let found = false;
  walk(node, (n) => {
    found ||= ts.isCallExpression(n) || ts.isNewExpression(n);
  });
  return found;
}

/**
 * `expect(x).toBe(x)` and `expect(true).toBe(true)` cannot fail because of the code under test. A repeated
 * call (`expect(f(a)).toBe(f(a))`) is kept: it checks that the function is stable.
 */
export function findTautologies(file: string, source: string): Violation[] {
  const sf = parse(file, source);
  const found: Violation[] = [];
  walk(sf, (node) => {
    if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return;
    if (!/^(toBe|toEqual|toStrictEqual)$/.test(node.expression.name.text)) return;
    const chain = expectCall(node.expression);
    const actual = chain?.call.arguments[0];
    const expected = node.arguments[0];
    if (!chain || chain.negated || !actual || !expected) return;
    const sameValue = actual.getText() === expected.getText() && !hasCall(actual);
    if (!sameValue && !(isLiteral(actual) && isLiteral(expected))) return;
    found.push({
      rule: 'tautology',
      line: sf.getLineAndCharacterOfPosition(node.expression.name.getStart()).line + 1,
      detail: node.getText().replace(/\s+/g, ' ').slice(0, 80),
    });
  });
  return found;
}
