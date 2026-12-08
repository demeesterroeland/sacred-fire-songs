/**
 * Chore 10.1.19 (#903): finds references to test files that do not exist, in comments and documents.
 *
 * Two kinds of reference:
 * - a path that starts at `testing/`, `e2e/` or `docs/testing/` must be exactly that file;
 * - a shorter name (`<name>.spec.ts`, `<folder>/<name>.test.tsx`) must be the end of the path of some file.
 * Globs and placeholders (`*.property.test.ts`, `<name>.feature`) are not references.
 */
const TEST_FILE = String.raw`(?:spec\.ts|steps\.ts|test\.tsx|test\.ts|test\.mjs|test\.sql|feature|bats)`;
// Not in the middle of a longer word, path, glob or placeholder. A leading `./` or `../` is skipped.
const START = String.raw`(?<![\w./*<>{}\[\]-])(?:\.{1,2}/)*`;

/** Any file under a test tree, whatever its type (fixtures, helpers, documents). */
const TREE_PATH = new RegExp(
  `${START}((?:testing|e2e|docs/testing)/(?:[\\w.\\[\\]-]+/)*[\\w.-]+\\.(?:tsx|ts|mjs|md|sh|bats|sql|txt|cho|feature))(?![\\w-])`,
  'g',
);
/** A test file by its name, with or without some of its folders. */
const TEST_NAME = new RegExp(`${START}((?:[\\w\\[\\]-][\\w.\\[\\]-]*/)*\\w[\\w.-]*?\\.${TEST_FILE})(?![\\w-])`, 'g');

const SOURCE_CODE = /\.(?:[cm]?[jt]sx?)$/;
/** In source code `<object>.feature` is a property. A file name stands in a comment or a string. */
const COMMENT_OR_STRING = /\/\/|\/\*|^\s*\*|['"`]/;

/** Changelog rows of documents and changelog comments of feature headers describe the past. */
function isHistory(file: string, line: string): boolean {
  if (file.endsWith('.md')) return /^\|\s*\*\*\d/.test(line);
  if (file.endsWith('.feature')) return /^\s*#\s*\d+\.\d+\s*[|–]/.test(line);
  return false;
}

export interface Reference {
  line: number;
  path: string;
}

export function testReferences(file: string, text: string): Reference[] {
  const found: Reference[] = [];
  text.split('\n').forEach((line, index) => {
    if (isHistory(file, line)) return;
    const paths = new Set<string>();
    for (const match of line.matchAll(TREE_PATH)) paths.add(match[1]);
    for (const match of line.matchAll(TEST_NAME)) {
      const isProperty =
        SOURCE_CODE.test(file) && match[1].endsWith('.feature') && !match[1].includes('/') &&
        !COMMENT_OR_STRING.test(line.slice(0, match.index));
      if (!isProperty) paths.add(match[1]);
    }
    for (const path of paths) found.push({ line: index + 1, path });
  });
  return found;
}

export function referenceExists(path: string, files: ReadonlySet<string>): boolean {
  if (files.has(path)) return true;
  if (/^(?:testing|e2e|docs\/testing)\//.test(path)) return false;
  return [...files].some((file) => file.endsWith(`/${path}`));
}
