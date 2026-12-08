import ts from 'typescript';

/** pg and its parts that can open a connection. */
const DRIVER = /^(?:pg|pg\/.*|pg-pool|pg-native)$/;

const namesDriver = (node: ts.Node | undefined): boolean => !!node && ts.isStringLiteralLike(node) && DRIVER.test(node.text);

/** True for `import pg`, `import * as pg` and `import { Client }`; false when every name is imported as a type only. */
function importsValue(clause: ts.ImportClause | undefined): boolean {
  if (!clause || clause.isTypeOnly) return false;
  if (clause.name) return true;
  const bindings = clause.namedBindings;
  if (!bindings) return false;
  return ts.isNamespaceImport(bindings) || bindings.elements.some((element) => !element.isTypeOnly);
}

function loadsValue(node: ts.Node): boolean {
  if (ts.isImportDeclaration(node)) return namesDriver(node.moduleSpecifier) && importsValue(node.importClause);
  if (ts.isExportDeclaration(node)) return namesDriver(node.moduleSpecifier) && !node.isTypeOnly;
  if (ts.isImportEqualsDeclaration(node)) {
    const reference = node.moduleReference;
    return !node.isTypeOnly && ts.isExternalModuleReference(reference) && namesDriver(reference.expression);
  }
  if (!ts.isCallExpression(node) || !namesDriver(node.arguments[0])) return false;
  const called = node.expression;
  return called.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(called) && /require/i.test(called.text));
}

/**
 * Whether this source gets hold of the pg driver, which it needs to make a client or a pool (#907). Types are fine.
 * Reads the syntax, so a comment or a string that mentions pg does not count.
 */
export function usesPgDriver(source: string, fileName: string): boolean {
  const walk = (node: ts.Node): boolean => loadsValue(node) || !!ts.forEachChild(node, walk);
  return walk(ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest));
}
