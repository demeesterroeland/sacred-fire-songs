// #697: static detector for tests that cannot fail for the right reason.
// Used by testing/contracts/vitest/assertions/vacuousAssertions.test.ts.
import ts from 'typescript';

export interface Violation {
  rule: 'data-skip';
  line: number;
  detail: string;
}

/** A skip that depends on the browser project is a scope decision, not a missing precondition. */
const PROJECT_CONDITION = /\btestInfo\.project\.|\bisMobile\b/;

function parse(file: string, source: string): ts.SourceFile {
  return ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
}

function walk(node: ts.Node, visit: (n: ts.Node) => void): void {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

/**
 * Playwright `test.skip(condition, reason)` / `test.fixme(...)` calls that do not depend on the browser
 * project. `allowedReasons` lists the reasons of skips that depend on the environment (never on seed data).
 */
export function findDataSkips(file: string, source: string, allowedReasons: string[] = []): Violation[] {
  const sf = parse(file, source);
  const found: Violation[] = [];
  walk(sf, (node) => {
    if (!ts.isCallExpression(node) || !/^test\.(skip|fixme)$/.test(node.expression.getText())) return;
    const [condition, reason] = node.arguments;
    if (condition && PROJECT_CONDITION.test(condition.getText())) return;
    const text = reason && ts.isStringLiteralLike(reason) ? reason.text : '';
    if (text && allowedReasons.includes(text)) return;
    found.push({
      rule: 'data-skip',
      line: sf.getLineAndCharacterOfPosition(node.getStart()).line + 1,
      detail: text || node.getText().slice(0, 80),
    });
  });
  return found;
}
