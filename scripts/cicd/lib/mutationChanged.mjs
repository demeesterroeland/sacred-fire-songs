#!/usr/bin/env node
/**
 * Warning-only mutation check of the lines a pull request changes (Story 9.1.12, #694).
 *
 * Stryker runs only on the added and modified lines of the files that the nightly run covers
 * (`mutate` in stryker.config.json, the only list), and the mutants no test caught are listed.
 */
import path from 'node:path';

/** Stryker reads `mutate` in order: a pattern adds files, a `!` pattern takes them away again. */
export function inScope(file, patterns) {
  let included = false;
  for (const pattern of patterns) {
    const negated = pattern.startsWith('!');
    if (path.posix.matchesGlob(file, negated ? pattern.slice(1) : pattern)) included = !negated;
  }
  return included;
}
